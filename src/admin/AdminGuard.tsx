import React, { createContext, useContext, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Lock, ShieldAlert, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api, useServerWaking } from '@/lib/api/http';
import { decideAccess, type MeState, type PlatformMe } from './access';
import { verticalAdminUrl } from './adminConfig';
import { useAdminSession } from './AdminSession';

const AdminMeContext = createContext<PlatformMe | null>(null);

/** The signed-in GLOBAL admin's /platform/me/ payload (inside AdminGuard only). */
export function useAdminMe(): PlatformMe {
  const me = useContext(AdminMeContext);
  if (!me) throw new Error('useAdminMe must be used inside AdminGuard');
  return me;
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid place-items-center bg-navy-deeper px-4 text-center text-white">
      <div className="max-w-md">{children}</div>
    </div>
  );
}

export function WakingNotice() {
  const waking = useServerWaking();
  if (!waking) return null;
  return (
    <p className="mt-3 text-sm text-white/50" role="status">
      Waking up the server… this can take up to a minute.
    </p>
  );
}

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { status, session, signOut } = useAdminSession();
  const location = useLocation();
  const userId = session?.user?.id;

  const meQuery = useQuery({
    queryKey: ['platform-me', userId],
    queryFn: () => api.get<PlatformMe>('/api/v1/platform/me/'),
    enabled: status === 'signed_in' && Boolean(userId),
    retry: false,
    staleTime: 5 * 60_000,
  });

  const meState: MeState = meQuery.isError
    ? { status: 'error', message: (meQuery.error as Error).message }
    : meQuery.data
      ? { status: 'ok', me: meQuery.data }
      : { status: meQuery.isFetching ? 'loading' : 'idle' };
  const decision = decideAccess(status, meState);

  // Non-admins are signed out so they aren't left holding a session on the hub.
  useEffect(() => {
    if (decision.kind === 'not_authorised') void signOut();
  }, [decision.kind, signOut]);

  switch (decision.kind) {
    case 'loading':
      return (
        <Screen>
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-cyan" aria-hidden="true" />
          <p className="mt-3 text-sm text-white/60">Checking access…</p>
          <WakingNotice />
        </Screen>
      );
    case 'login':
      return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
    case 'error':
      return (
        <Screen>
          <WifiOff className="mx-auto mb-3 h-8 w-8 text-cyan" aria-hidden="true" />
          <h1 className="text-xl font-bold">Can't reach the server</h1>
          <p className="mt-2 text-sm text-white/60">{decision.message}</p>
          <div className="mt-5 flex justify-center gap-3">
            <Button onClick={() => meQuery.refetch()} className="bg-cyan text-navy-dark hover:bg-cyan-light">
              Try again
            </Button>
            <Button variant="outline" onClick={() => signOut()} className="border-white/20 bg-transparent text-white hover:bg-white/5">
              Sign out
            </Button>
          </div>
        </Screen>
      );
    case 'vertical_only':
      return (
        <Screen>
          <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-cyan" aria-hidden="true" />
          <h1 className="text-xl font-bold">No access to the global console</h1>
          <p className="mt-2 text-sm text-white/60">Your admin access is for specific products. Open your console:</p>
          <div className="mt-5 flex flex-col gap-2">
            {decision.verticals.map((vertical) => (
              <a
                key={vertical}
                href={verticalAdminUrl(vertical)}
                className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium capitalize hover:border-cyan/50 hover:text-cyan"
              >
                {vertical} admin
              </a>
            ))}
          </div>
          <button onClick={() => signOut()} className="mt-5 text-sm text-white/50 hover:text-white">
            Sign out
          </button>
        </Screen>
      );
    case 'not_authorised':
      return (
        <Screen>
          <Lock className="mx-auto mb-3 h-8 w-8 text-cyan" aria-hidden="true" />
          <h1 className="text-xl font-bold">Not authorised</h1>
          <p className="mt-2 text-sm text-white/60">This console is for Mispar Technologies staff only.</p>
          <a href="/" className="mt-5 inline-block text-sm text-cyan hover:underline">
            Back to mispartechnologies.com
          </a>
        </Screen>
      );
    case 'global':
      return <AdminMeContext.Provider value={decision.me}>{children}</AdminMeContext.Provider>;
  }
}
