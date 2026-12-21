import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updatePassword,
  updateProfile,
  EmailAuthProvider,
  reauthenticateWithCredential,
  confirmPasswordReset,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleClientId, googleProvider, isFirebaseConfigured } from '../config/firebase';
import { UserProfile } from '../types';
import { dataService, generateTrackingId } from '../services/dataService';

interface AuthContextValue {
  user: UserProfile | null;
  firebaseUser: User | null;
  loading: boolean;
  isPreviewMode: boolean;
  signUp: (params: { name: string; email: string; password: string; referralCode?: string }) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithGoogleCredential: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  verifyPreviewEmail: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  completePasswordReset: (oobCode: string, newPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateAccountProfile: (updates: Partial<UserProfile>) => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  toggleSavedProject: (projectId: string) => Promise<void>;
  recordRecentlyViewed: (projectId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const PREVIEW_SESSION_KEY = 'nx_preview_session_uid';
const PREVIEW_CREDENTIALS_KEY = 'nx_preview_credentials';
const USERS_KEY = 'nx_users';

interface LocalCredentialRecord {
  uid: string;
  email: string;
  passwordHash: string;
}

function simpleHash(input: string): string {
  // Non-crypto browser preview digest so passwords are not stored verbatim in local preview storage
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return `pv_${(h >>> 0).toString(16)}`;
}

function readUsers(): UserProfile[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') as UserProfile[];
  } catch {
    return [];
  }
}

function writeUsers(users: UserProfile[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isPreviewMode = !isFirebaseConfigured;

  const loadOrCreateFirestoreProfile = useCallback(async (fbUser: User): Promise<UserProfile> => {
    if (!db) throw new Error('Firestore not initialized');
    const userRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userRef);
    const tokenResult = await fbUser.getIdTokenResult();
    const claimRole = tokenResult.claims?.role === 'admin' ? 'admin' : undefined;

    if (snap.exists()) {
      const existing = snap.data() as UserProfile;
      const merged: UserProfile = {
        ...existing,
        emailVerified: fbUser.emailVerified || existing.emailVerified,
        role: claimRole || existing.role || 'client',
      };
      if (merged.emailVerified !== existing.emailVerified) {
        await setDoc(userRef, { emailVerified: merged.emailVerified }, { merge: true });
      }
      return merged;
    }

    const profile: UserProfile = {
      uid: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Studio Client',
      email: fbUser.email || '',
      emailVerified: fbUser.emailVerified,
      photoURL: fbUser.photoURL || undefined,
      role: claimRole || 'client',
      membershipPlan: 'free',
      membershipStatus: 'active',
      referralCode: generateTrackingId('NXREF'),
      savedProjects: [],
      recentlyViewed: [],
      notificationsEnabled: true,
      createdAt: new Date().toISOString(),
    };
    await setDoc(userRef, profile);
    return profile;
  }, []);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      getRedirectResult(auth)
        .then(async (result) => {
          if (result?.user) {
            const prof = await loadOrCreateFirestoreProfile(result.user);
            setUser(prof);
          }
        })
        .catch(() => {});

      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        setFirebaseUser(fbUser);
        if (fbUser) {
          try {
            const prof = await loadOrCreateFirestoreProfile(fbUser);
            setUser(prof);
          } catch {
            setUser(null);
          }
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsub;
    }

    // Local preview session restore
    const uid = localStorage.getItem(PREVIEW_SESSION_KEY);
    if (uid) {
      const found = readUsers().find((u) => u.uid === uid) || null;
      setUser(found);
    }
    setLoading(false);
  }, [loadOrCreateFirestoreProfile]);

  const signUp = async ({
    name,
    email,
    password,
    referralCode,
  }: {
    name: string;
    email: string;
    password: string;
    referralCode?: string;
  }) => {
    const cleanEmail = email.trim().toLowerCase();
    if (isFirebaseConfigured && auth && db) {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: name.trim() });
      await sendEmailVerification(cred.user);
      const profile: UserProfile = {
        uid: cred.user.uid,
        name: name.trim(),
        email: cleanEmail,
        emailVerified: false,
        role: 'client',
        membershipPlan: 'free',
        membershipStatus: 'active',
        referralCode: generateTrackingId('NXREF'),
        referredBy: referralCode?.trim() || undefined,
        savedProjects: [],
        recentlyViewed: [],
        notificationsEnabled: true,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', cred.user.uid), profile);
      setUser(profile);
      return;
    }

    // Local preview mode
    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const uid = `usr-${Date.now()}`;
    const newProfile: UserProfile = {
      uid,
      name: name.trim(),
      email: cleanEmail,
      emailVerified: false,
      role: 'client',
      membershipPlan: 'free',
      membershipStatus: 'active',
      referralCode: generateTrackingId('NXREF'),
      referredBy: referralCode?.trim() || undefined,
      savedProjects: [],
      recentlyViewed: [],
      notificationsEnabled: true,
      createdAt: new Date().toISOString(),
    };
    users.push(newProfile);
    writeUsers(users);

    const creds = JSON.parse(
      localStorage.getItem(PREVIEW_CREDENTIALS_KEY) || '[]'
    ) as LocalCredentialRecord[];
    creds.push({ uid, email: cleanEmail, passwordHash: simpleHash(password) });
    localStorage.setItem(PREVIEW_CREDENTIALS_KEY, JSON.stringify(creds));
    localStorage.setItem(PREVIEW_SESSION_KEY, uid);
    setUser(newProfile);
    await dataService.addNotification({
      userId: uid,
      title: 'Welcome to NEXORA STUDIOS',
      body: 'Please verify your email address in Account Settings or via the verification banner.',
      type: 'system',
      link: '/dashboard/settings',
    });
  };

  const signIn = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (isFirebaseConfigured && auth) {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const prof = await loadOrCreateFirestoreProfile(cred.user);
      setUser(prof);
      return;
    }

    const creds = JSON.parse(
      localStorage.getItem(PREVIEW_CREDENTIALS_KEY) || '[]'
    ) as LocalCredentialRecord[];
    const match = creds.find(
      (c) => c.email === cleanEmail && c.passwordHash === simpleHash(password)
    );
    if (!match) {
      throw new Error('Invalid email or password.');
    }
    const foundUser = readUsers().find((u) => u.uid === match.uid);
    if (!foundUser) throw new Error('Account profile not found.');
    localStorage.setItem(PREVIEW_SESSION_KEY, foundUser.uid);
    setUser(foundUser);
  };

  const signInWithGoogle = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const prof = await loadOrCreateFirestoreProfile(cred.user);
        setUser(prof);
        return;
      } catch (err) {
        const code = (err as { code?: string }).code || '';
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-environment') {
          await signInWithRedirect(auth, googleProvider);
          return;
        }
        if (code === 'auth/operation-not-allowed') {
          throw new Error(
            'Google Sign-In is disabled in Firebase Console. Enable Authentication -> Sign-in method -> Google.'
          );
        }
        if (code === 'auth/unauthorized-domain') {
          throw new Error(
            `Domain "${window.location.hostname}" is not authorized in Firebase Console -> Authentication -> Settings -> Authorized domains.`
          );
        }
        throw err;
      }
    }

    throw new Error(
      googleClientId
        ? 'Use the Google Sign-In button rendered below to continue with your Google account.'
        : 'Google OAuth is not configured yet. Add VITE_FIREBASE_* keys or VITE_GOOGLE_CLIENT_ID in .env.'
    );
  };

  const signInWithGoogleCredential = async (idToken: string) => {
    let verified: {
      uid: string;
      email: string;
      name: string;
      photoURL?: string;
      emailVerified: boolean;
    };

    try {
      const res = await fetch('/api/auth/google-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Google token verification failed');
      }
      verified = (await res.json()) as typeof verified;
    } catch {
      const fallbackResp = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
      );
      if (!fallbackResp.ok) {
        throw new Error('Could not verify Google OAuth token.');
      }
      const info = (await fallbackResp.json()) as {
        sub: string;
        email: string;
        name?: string;
        picture?: string;
        email_verified?: string | boolean;
        aud?: string;
      };
      if (googleClientId && info.aud !== googleClientId) {
        throw new Error('Google OAuth Client ID mismatch.');
      }
      verified = {
        uid: `google-${info.sub}`,
        email: info.email,
        name: info.name || info.email.split('@')[0],
        photoURL: info.picture,
        emailVerified: info.email_verified === true || info.email_verified === 'true',
      };
    }

    const cleanEmail = verified.email.trim().toLowerCase();
    const users = readUsers();
    let profile = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!profile) {
      profile = {
        uid: verified.uid,
        name: verified.name,
        email: cleanEmail,
        emailVerified: verified.emailVerified,
        photoURL: verified.photoURL,
        role: 'client',
        membershipPlan: 'free',
        membershipStatus: 'active',
        referralCode: generateTrackingId('NXREF'),
        savedProjects: [],
        recentlyViewed: [],
        notificationsEnabled: true,
        createdAt: new Date().toISOString(),
      };
      users.push(profile);
    } else {
      profile = {
        ...profile,
        emailVerified: profile.emailVerified || verified.emailVerified,
        photoURL: profile.photoURL || verified.photoURL,
      };
      const idx = users.findIndex((u) => u.uid === profile!.uid);
      if (idx >= 0) users[idx] = profile;
    }
    writeUsers(users);
    localStorage.setItem(PREVIEW_SESSION_KEY, profile.uid);
    setUser(profile);
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem(PREVIEW_SESSION_KEY);
    setUser(null);
    setFirebaseUser(null);
  };

  const sendVerificationEmail = async () => {
    if (isFirebaseConfigured && auth?.currentUser) {
      await sendEmailVerification(auth.currentUser);
      return;
    }
    // Local preview simulates sending email verification
    if (!user) throw new Error('Not signed in.');
  };

  const verifyPreviewEmail = async () => {
    if (!user || isFirebaseConfigured) return;
    await updateAccountProfile({ emailVerified: true });
  };

  const requestPasswordReset = async (email: string) => {
    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
      return;
    }
    const users = readUsers();
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!exists) {
      throw new Error('No account found with that email address.');
    }
  };

  const completePasswordReset = async (oobCode: string, newPassword: string) => {
    if (isFirebaseConfigured && auth) {
      await confirmPasswordReset(auth, oobCode, newPassword);
      return;
    }
    // Local preview reset via oobCode as email token
    const creds = JSON.parse(
      localStorage.getItem(PREVIEW_CREDENTIALS_KEY) || '[]'
    ) as LocalCredentialRecord[];
    const target = creds.find((c) => c.email === oobCode.trim().toLowerCase());
    if (!target) throw new Error('Invalid or expired password reset token.');
    target.passwordHash = simpleHash(newPassword);
    localStorage.setItem(PREVIEW_CREDENTIALS_KEY, JSON.stringify(creds));
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (isFirebaseConfigured && auth?.currentUser && auth.currentUser.email) {
      const cred = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, cred);
      await updatePassword(auth.currentUser, newPassword);
      return;
    }
    if (!user) throw new Error('Not signed in.');
    const creds = JSON.parse(
      localStorage.getItem(PREVIEW_CREDENTIALS_KEY) || '[]'
    ) as LocalCredentialRecord[];
    const target = creds.find((c) => c.uid === user.uid);
    if (!target || target.passwordHash !== simpleHash(currentPassword)) {
      throw new Error('Current password is incorrect.');
    }
    target.passwordHash = simpleHash(newPassword);
    localStorage.setItem(PREVIEW_CREDENTIALS_KEY, JSON.stringify(creds));
  };

  const updateAccountProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    await dataService.updateUserProfile(user.uid, updates);
    if (isFirebaseConfigured && auth?.currentUser && updates.name) {
      await updateProfile(auth.currentUser, { displayName: updates.name });
    }
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const refreshUserProfile = async () => {
    if (isFirebaseConfigured && auth?.currentUser) {
      await auth.currentUser.reload();
      const prof = await loadOrCreateFirestoreProfile(auth.currentUser);
      setUser(prof);
      return;
    }
    if (user) {
      const found = readUsers().find((u) => u.uid === user.uid);
      if (found) setUser(found);
    }
  };

  const toggleSavedProject = async (projectId: string) => {
    if (!user) return;
    const exists = user.savedProjects.includes(projectId);
    const next = exists
      ? user.savedProjects.filter((id) => id !== projectId)
      : [projectId, ...user.savedProjects];
    await updateAccountProfile({ savedProjects: next });
  };

  const recordRecentlyViewed = async (projectId: string) => {
    if (!user) return;
    const next = [projectId, ...user.recentlyViewed.filter((id) => id !== projectId)].slice(0, 8);
    await updateAccountProfile({ recentlyViewed: next });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        isPreviewMode,
        signUp,
        signIn,
        signInWithGoogle,
        signInWithGoogleCredential,
        logout,
        sendVerificationEmail,
        verifyPreviewEmail,
        requestPasswordReset,
        completePasswordReset,
        changePassword,
        updateAccountProfile,
        refreshUserProfile,
        toggleSavedProject,
        recordRecentlyViewed,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
