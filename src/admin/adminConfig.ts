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

/** Where a vertical admin's own console lives. */
export const verticalAdminUrl = (vertical: string) => `https://${vertical}.mispartechnologies.com/admin`;
