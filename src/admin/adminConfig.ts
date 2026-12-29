/**
 * The one file to change when copying `src/admin/` into another repo.
 *
 * apiBase     — admin API prefix on the backend.
 * fixedDomain — null on the hub (all verticals). A vertical site sets its own
 *               vertical ("school" | "church" | "corporate") so every admin
 *               call is pinned to it.
 * appLabel    — shown in the sidebar and page titles.
 * homeUrl     — where "Back to home" on the admin sign-in page goes.
 */

export type Vertical = 'school' | 'church' | 'corporate';

export interface AdminConfig {
  apiBase: string;
  fixedDomain: Vertical | null;
  appLabel: string;
  homeUrl: string;
}

export const adminConfig: AdminConfig = {
  apiBase: '/api/v1/admin',
  fixedDomain: null,
  appLabel: 'Mispar Global Admin',
  homeUrl: '/',
};

const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
const fromEnv = (key: string, fallback: string) => env[key]?.trim() || fallback;

// Live consoles. The *.mispartechnologies.com hosts are parked for now, so the
// defaults are the Vercel aliases; the VITE_* variables override each one.
const VERTICAL_CONSOLES: Record<Vertical, string> = {
  school: fromEnv('VITE_SCHOOL_CONSOLE_URL', 'https://schools-mispartech.vercel.app/admin'),
  church: fromEnv('VITE_CHURCH_CONSOLE_URL', 'https://church-mispartechnologies.vercel.app/admin'),
  corporate: fromEnv('VITE_CORPORATE_CONSOLE_URL', 'https://corporate-mispartechnologies.vercel.app/admin'),
};

/** Where a vertical admin's own console lives. */
export const verticalAdminUrl = (vertical: string) =>
  VERTICAL_CONSOLES[vertical.toLowerCase() as Vertical] ?? `https://${vertical}.mispartechnologies.com/admin`;
