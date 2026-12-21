import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { dataService } from '../services/dataService';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';

export const AdminSetupPage: React.FC = () => {
  const { user, refreshUserProfile, isPreviewMode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [setupSecret, setSetupSecret] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dataService.hasAnyAdmin().then(setHasAdmin).catch(() => setHasAdmin(false));
  }, []);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      await dataService.bootstrapFirstAdmin(user.uid, setupSecret);
      await refreshUserProfile();
      showToast('Admin Account Activated', 'Redirecting to Admin Dashboard.', 'success');
      navigate('/admin');
    } catch (err) {
      showToast('Admin Setup Failed', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <SeoHead title="First Administrator Setup" />
      <div className="nx-card p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <Badge variant="purple">RBAC Security Bootstrap</Badge>
            <h1 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-1">
              First Administrator Setup
            </h1>
          </div>
        </div>

        {hasAdmin === true && user?.role !== 'admin' ? (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Administrator Already Configured</p>
              <p className="mt-1">
                One-time setup is locked because an administrator already exists. Additional
                administrators can only be promoted by an existing admin inside the Admin Dashboard.
              </p>
            </div>
          </div>
        ) : user?.role === 'admin' ? (
          <div className="space-y-4">
            <p className="text-sm text-emerald-500 font-medium">
              Your account ({user.email}) already holds Administrator privileges.
            </p>
            <Link to="/admin">
              <Button className="w-full">Open Admin Dashboard</Button>
            </Link>
          </div>
        ) : !user ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              No default administrator credentials are ever exposed in client code. To claim the
              initial administrator role, first sign up or sign in with your own verified account,
              then return here with your server setup secret.
            </p>
            <Link to="/auth" state={{ from: '/admin/setup' }}>
              <Button className="w-full">Sign In / Create Account First</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleBootstrap} className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Signed in as <strong>{user.email}</strong>.{' '}
              {isPreviewMode
                ? 'Enter a strong setup passphrase (min 8 chars) to initialize the first local preview admin.'
                : 'Enter the ADMIN_SETUP_SECRET configured in your Firebase Cloud Functions environment.'}
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Setup Secret / Passphrase *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={setupSecret}
                  onChange={(e) => setSetupSecret(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
            <Button type="submit" className="w-full" loading={submitting}>
              Activate Administrator Role
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
