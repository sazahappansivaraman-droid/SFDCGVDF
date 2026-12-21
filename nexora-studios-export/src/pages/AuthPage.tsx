import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Info, KeyRound, Lock, Mail, ShieldCheck, User as UserIcon } from 'lucide-react';
import { googleClientId, isFirebaseConfigured } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { SeoHead } from '../components/common/SeoHead';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset';

export const AuthPage: React.FC = () => {
  const {
    user,
    isPreviewMode,
    signIn,
    signUp,
    signInWithGoogle,
    signInWithGoogleCredential,
    requestPasswordReset,
    completePasswordReset,
    sendVerificationEmail,
    verifyPreviewEmail,
  } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialMode: AuthMode = searchParams.get('oobCode')
    ? 'reset'
    : searchParams.get('mode') === 'signup'
      ? 'signup'
      : 'signin';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState(searchParams.get('ref') || '');
  const [resetCode, setResetCode] = useState(searchParams.get('oobCode') || '');
  const [submitting, setSubmitting] = useState(false);
  const [showGoogleSetup, setShowGoogleSetup] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  useEffect(() => {
    if (user && user.emailVerified) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  useEffect(() => {
    if (isFirebaseConfigured || !googleClientId || !googleBtnRef.current) return;
    if (mode !== 'signin' && mode !== 'signup') return;

    const initGis = () => {
      const g = (window as unknown as {
        google?: {
          accounts: {
            id: {
              initialize: (opts: {
                client_id: string;
                callback: (resp: { credential?: string }) => void;
              }) => void;
              renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
            };
          };
        };
      }).google;
      if (!g?.accounts?.id || !googleBtnRef.current) return;
      g.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (resp) => {
          if (!resp.credential) return;
          setSubmitting(true);
          try {
            await signInWithGoogleCredential(resp.credential);
            showToast('Signed In with Google', 'Google account verified.', 'success');
            navigate(redirectTo, { replace: true });
          } catch (err) {
            showToast('Google Sign-In Error', (err as Error).message, 'error');
          } finally {
            setSubmitting(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      g.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with',
      });
    };

    const existingScript = document.getElementById('google-gsi-script');
    if (existingScript) {
      initGis();
      return;
    }
    const script = document.createElement('script');
    script.id = 'google-gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGis;
    document.head.appendChild(script);
  }, [mode, navigate, redirectTo, showToast, signInWithGoogleCredential]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
        showToast('Signed In', 'Welcome back to NEXORA STUDIOS.', 'success');
        navigate(redirectTo, { replace: true });
      } else if (mode === 'signup') {
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await signUp({ name, email, password, referralCode });
        showToast(
          'Account Created',
          'Verification link prepared. Please verify your email address.',
          'success'
        );
      } else if (mode === 'forgot') {
        await requestPasswordReset(email);
        showToast(
          'Password Reset Requested',
          isPreviewMode
            ? `In Local Preview Mode, switch to "Complete Reset" and enter your email (${email}) as the reset token.`
            : 'Check your inbox for the password reset link.',
          'info'
        );
        if (isPreviewMode) {
          setResetCode(email);
          setMode('reset');
        }
      } else if (mode === 'reset') {
        if (password.length < 8) {
          throw new Error('New password must be at least 8 characters.');
        }
        await completePasswordReset(resetCode, password);
        showToast('Password Updated', 'You can now sign in with your new password.', 'success');
        setMode('signin');
      }
    } catch (err) {
      showToast('Authentication Error', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (!isFirebaseConfigured && !googleClientId) {
      setShowGoogleSetup((prev) => !prev);
      showToast(
        'Google OAuth Setup Needed',
        'Add Firebase Auth keys or VITE_GOOGLE_CLIENT_ID in .env to enable Google Sign-In.',
        'info'
      );
      return;
    }
    setSubmitting(true);
    try {
      await signInWithGoogle();
      showToast('Signed In with Google', 'Welcome to NEXORA STUDIOS.', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      showToast('Google Sign-In', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (user && !user.emailVerified) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <SeoHead title="Verify Your Email" />
        <div className="nx-card p-8 space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
            <Mail className="w-7 h-7" />
          </div>
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Verify Your Email Address
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            We registered <strong>{user.email}</strong>. Please verify your email address before
            submitting verified consultations or billing actions.
          </p>
          <div className="flex flex-col gap-2.5">
            {isPreviewMode ? (
              <Button
                onClick={async () => {
                  await verifyPreviewEmail();
                  showToast('Email Verified', 'Preview account verified.', 'success');
                  navigate(redirectTo, { replace: true });
                }}
                icon={<CheckCircle2 className="w-4 h-4" />}
              >
                Verify Email (Preview Confirmation)
              </Button>
            ) : (
              <Button
                onClick={async () => {
                  await sendVerificationEmail();
                  showToast('Verification Email Sent', `Check ${user.email}.`, 'success');
                }}
              >
                Resend Verification Email
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Continue to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <SeoHead title="Client Portal Sign In" />
      <div className="nx-card p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <Badge variant="purple">Client &amp; Studio Portal</Badge>
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            {mode === 'signin' && 'Sign In to NEXORA STUDIOS'}
            {mode === 'signup' && 'Create Your Client Account'}
            {mode === 'forgot' && 'Reset Your Password'}
            {mode === 'reset' && 'Set a New Password'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track projects, manage memberships, and consult directly with our team.
          </p>
        </div>

        {(mode === 'signin' || mode === 'signup') && (
          <div className="space-y-3">
            {!isFirebaseConfigured && googleClientId ? (
              <div ref={googleBtnRef} className="flex justify-center" />
            ) : (
              <button
                type="button"
                onClick={handleGoogle}
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-sm font-medium text-slate-800 dark:text-white flex items-center justify-center gap-2.5 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                Continue with Google
              </button>
            )}

            {showGoogleSetup && !isFirebaseConfigured && !googleClientId && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-200 space-y-1.5 leading-relaxed">
                <p className="font-semibold flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0" /> Enable Google Sign-In in 1 Step
                </p>
                <p>
                  Copy <code className="font-mono">.env.example</code> to{' '}
                  <code className="font-mono">.env</code> and set either:
                </p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>
                    <strong>Firebase Auth:</strong> Fill <code className="font-mono">VITE_FIREBASE_*</code>{' '}
                    and enable Google in Firebase Console &rarr; Authentication &rarr; Sign-in method.
                  </li>
                  <li>
                    <strong>Direct Google OAuth:</strong> Set{' '}
                    <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> with Authorized JS origin{' '}
                    <code className="font-mono">{window.location.origin}</code>.
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-200 dark:border-white/10 w-full" />
          <span className="bg-white dark:bg-[#0E111B] px-3 text-[11px] font-mono uppercase text-slate-400">
            {mode === 'signin' || mode === 'signup' ? 'or with email' : 'account recovery'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Rivera"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Reset Code / Token *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Paste reset code"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {mode === 'reset' ? 'New Password *' : 'Password *'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Referral Code (Optional)
                </label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="NXREF-XXXX"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </>
          )}

          <Button type="submit" className="w-full" loading={submitting}>
            {mode === 'signin' && 'Sign In'}
            {mode === 'signup' && 'Create Free Account'}
            {mode === 'forgot' && 'Send Reset Link'}
            {mode === 'reset' && 'Confirm New Password'}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500 dark:text-slate-400 space-y-2 pt-2">
          {mode === 'signin' && (
            <>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-purple-600 dark:text-cyan-300 hover:underline block mx-auto"
              >
                Forgot your password?
              </button>
              <p>
                New to NEXORA STUDIOS?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="font-semibold text-purple-600 dark:text-cyan-300 hover:underline"
                >
                  Create an account
                </button>
              </p>
            </>
          )}
          {mode !== 'signin' && (
            <button
              type="button"
              onClick={() => setMode('signin')}
              className="font-semibold text-purple-600 dark:text-cyan-300 hover:underline"
            >
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
