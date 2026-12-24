/**
 * /admin-register — first-run setup for the very first GLOBAL (super) admin.
 *
 * Creates (or signs in to) a Supabase account, then calls the backend's
 * bootstrap endpoint, which grants GLOBAL scope only while no GLOBAL admin
 * exists. After that the backend refuses every attempt and this page shows
 * "setup complete", so leaving it deployed is safe. Delete the route in
 * App.tsx once you no longer want it. Everyone else is added from Staff.
 */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { adminApi } from '../api/client';
import { adminConfig } from '../adminConfig';
import {
  CONFIRM_EMAIL_MESSAGE,
  MIN_PASSWORD_LENGTH,
  bootstrapErrorMessage,
  isAlreadyRegistered,
  isEmailNotConfirmed,
  validateRegisterForm,
} from '../register';

type Availability = 'checking' | 'open' | 'closed' | 'unreachable';

const inputClass = 'border-white/15 bg-white/5 text-white';

/** Ensure there is a Supabase session for these credentials; returns a message when there can't be one yet. */
async function ensureSession(email: string, password: string): Promise<string | null> {
  const signUp = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${window.location.origin}/admin-register` },
  });
  if (signUp.data.session) return null;
  if (signUp.error && !isAlreadyRegistered(signUp.error.message)) return signUp.error.message;

  // The account already exists, or email confirmation is on: try signing in.
  const signIn = await supabase.auth.signInWithPassword({ email, password });
  if (signIn.data.session) return null;
  if (isEmailNotConfirmed(signIn.error?.message)) return CONFIRM_EMAIL_MESSAGE;
  if (!signUp.error && !signIn.error) return CONFIRM_EMAIL_MESSAGE;
  return signIn.error?.message ?? 'Sign-in failed. Please try again.';
}

export default function AdminRegisterPage() {
  const navigate = useNavigate();
  const [availability, setAvailability] = useState<Availability>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const check = () => {
    setAvailability('checking');
    adminApi
      .bootstrapStatus()
      .then((s) => setAvailability(s.available ? 'open' : 'closed'))
      .catch(() => setAvailability('unreachable'));
  };
  useEffect(check, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const invalid = validateRegisterForm({ email, password, confirm });
    if (invalid) {
      setError(invalid);
      return;
    }

    setSubmitting(true);
    try {
      const problem = await ensureSession(email.trim(), password);
      if (problem === CONFIRM_EMAIL_MESSAGE) {
        setNotice(problem);
        return;
      }
      if (problem) {
        setError(problem);
        return;
      }
      await adminApi.bootstrap();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(bootstrapErrorMessage(err));
      check();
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
          <h1 className="text-xl font-bold">Create the super admin</h1>
          <p className="mt-1 text-sm text-white/50">
            First-time setup. This creates the first global admin; it closes once one exists.
          </p>

          {availability === 'checking' && (
            <p className="mt-6 flex items-center gap-2 text-sm text-white/60">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              Checking setup status… The server may take up to a minute to wake up.
            </p>
          )}

          {availability === 'unreachable' && (
            <div className="mt-6 space-y-3 text-sm">
              <p className="text-red-300">Could not reach the server.</p>
              <Button onClick={check} variant="outline" className="border-white/15 bg-transparent text-white">
                Try again
              </Button>
            </div>
          )}

          {availability === 'closed' && (
            <div className="mt-6 space-y-3 text-sm text-white/70">
              <p>Setup is already complete: a global admin exists.</p>
              <p>
                If that's you, sign in. Other admins are added by a global admin from the Staff page in the
                console.
              </p>
              <Link to="/auth" className="inline-block font-semibold text-cyan hover:underline">
                Go to sign in
              </Link>
            </div>
          )}

          {availability === 'open' && (
            <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="reg-email" className="text-white/80">
                  Email
                </Label>
                <Input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-password" className="text-white/80">
                  Password
                </Label>
                <Input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-confirm" className="text-white/80">
                  Confirm password
                </Label>
                <Input
                  id="reg-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputClass}
                />
              </div>
              <p className="text-xs text-white/40">
                Already have a Mispar account, for example on Mispar School? Use the same email and password.
              </p>
              {error && (
                <p
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
                  role="alert"
                >
                  {error}
                </p>
              )}
              {notice && (
                <p className="rounded-lg border border-cyan/30 bg-cyan/10 px-3 py-2 text-sm text-cyan" role="status">
                  {notice}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-cyan font-semibold text-navy-dark hover:bg-cyan-light"
              >
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                Create super admin
              </Button>
            </form>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-white/40">
          Already set up?{' '}
          <Link to="/auth" className="text-cyan hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
