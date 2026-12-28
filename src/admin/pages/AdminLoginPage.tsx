import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { adminConfig } from '../adminConfig';
import { useAdminSession } from '../AdminSession';

export default function AdminLoginPage() {
  const { status, signIn } = useAdminSession();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === 'signed_in') return <Navigate to={from} replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-navy-deeper px-4 text-white">
      <a
        href={adminConfig.homeUrl}
        className="fixed left-4 top-4 inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-cyan"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to home
      </a>
      <div className="w-full max-w-sm">
        <a href={adminConfig.homeUrl} className="mb-8 block text-center text-2xl font-bold">
          Mispar <span className="text-cyan">Technologies</span>
        </a>
        <div className="glass-card p-6">
          <h1 className="text-xl font-bold">Sign in</h1>
          <p className="mt-1 text-sm text-white/50">{adminConfig.appLabel}. Mispar staff only.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-white/80">
                Email
              </Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-white/15 bg-white/5 text-white"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-password" className="text-white/80">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-white/15 bg-white/5 pr-10 text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  aria-controls="admin-password"
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-white/50 hover:text-cyan"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>
            {error && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300" role="alert">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting || status === 'loading'}
              className="w-full bg-cyan font-semibold text-navy-dark hover:bg-cyan-light"
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              Sign in
            </Button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs text-white/40">
          Use the same account you sign in with on any Mispar product.
        </p>
      </div>
    </div>
  );
}
