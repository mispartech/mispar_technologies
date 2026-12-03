import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { useServerWaking } from '@/lib/api/http';
import { adminConfig } from './adminConfig';
import { useAdminMe } from './AdminGuard';
import { useAdminSession } from './AdminSession';
import { ADMIN_COMING_SOON_NAV, ADMIN_NAV, type AdminNavItem } from './nav';

function NavItem({ item }: { item: AdminNavItem }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path ? `/admin/${item.path}` : '/admin'}
      end={!item.path}
      className={({ isActive }) =>
        `flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors ${
          isActive ? 'bg-cyan/15 text-cyan' : 'text-white/60 hover:bg-white/5 hover:text-white'
        }`
      }
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {item.label}
    </NavLink>
  );
}

export default function AdminLayout() {
  const me = useAdminMe();
  const { session, signOut } = useAdminSession();
  const location = useLocation();
  const waking = useServerWaking();
  const [open, setOpen] = useState(false);
  const email = me.user?.email || session?.user?.email || '';
  const scope = me.platform_admin?.scope ?? '';

  useEffect(() => setOpen(false), [location.pathname]);

  const sidebar = (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/5 bg-navy-dark p-3 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="mb-4 flex items-center justify-between px-2 py-1">
        <div>
          <div className="font-bold leading-tight text-white">
            Mispar <span className="text-cyan">Admin</span>
          </div>
          <div className="text-[11px] text-white/40">{adminConfig.appLabel}</div>
        </div>
        <button className="text-white/60 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto" aria-label="Admin">
        {ADMIN_NAV.map((item) => (
          <NavItem key={item.path} item={item} />
        ))}
        <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-white/30">Coming soon</p>
        {ADMIN_COMING_SOON_NAV.map((item) => (
          <NavItem key={item.path} item={item} />
        ))}
      </nav>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-navy-deeper text-white">
      {sidebar}
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-white/5 bg-navy-deeper/90 px-4 backdrop-blur">
          <button className="text-white/70 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          {waking && (
            <span className="hidden text-xs text-white/50 sm:inline" role="status">
              Waking up the server…
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan/30 bg-cyan/10 px-2.5 py-0.5 text-xs font-medium text-cyan">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {scope}
          </span>
          <span className="hidden max-w-[16rem] truncate text-sm text-white/70 md:inline">{email}</span>
          <button
            onClick={() => signOut()}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-white/60 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
