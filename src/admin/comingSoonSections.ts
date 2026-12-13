/** Console sections whose backend is not built yet; each still calls its real endpoint(s). */

export interface ComingSoonSection {
  title: string;
  feature: string;
  description: string;
  /** Admin endpoints this page reads, e.g. ["subscriptions", "payments"]. */
  endpoints: string[];
}

export const COMING_SOON_SECTIONS: Record<string, ComingSoonSection> = {
  billing: {
    title: 'Billing',
    feature: 'Billing',
    description: 'Subscriptions, invoices and payments for every organization will be managed here.',
    endpoints: ['subscriptions', 'payments'],
  },
  support: {
    title: 'Support requests',
    feature: 'Support requests',
    description: 'Requests from organizations will be listed and answered here.',
    endpoints: ['support-requests'],
  },
  announcements: {
    title: 'Announcements',
    feature: 'Announcements',
    description: 'Messages to admins across Mispar products will be written and scheduled here.',
    endpoints: ['announcements'],
  },
  'feature-flags': {
    title: 'Feature flags',
    feature: 'Feature flags',
    description: 'Features will be switched on or off per organization or product here.',
    endpoints: ['feature-flags'],
  },
};
