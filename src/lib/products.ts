/**
 * The Mispar Technologies product catalog: the single source for every place
 * the hub site mentions a product (navbar, hero, products section, footer,
 * redirects). Add or rename a product here, not in the components.
 */
import type { LucideIcon } from 'lucide-react';
import { ScanFace, MailCheck, GraduationCap } from 'lucide-react';

export interface ProductEdition {
  name: string;
  description: string;
  /** Omit while the edition isn't live; it's then shown as "Coming soon". */
  url?: string;
  /** Customer sign-in page. Editions with one are listed in the navbar "Sign in" menu. */
  signInUrl?: string;
  /** Customer sign-up page, shown next to sign-in when set. */
  registerUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  /** Short line under the name. */
  tagline: string;
  description: string;
  highlights: string[];
  url: string;
  ctaLabel: string;
  icon: LucideIcon;
  /** Tailwind gradient stops for the card accent. */
  accent: string;
  editions?: ProductEdition[];
}

export const SCHOOL_URL = 'https://school.mispartechnologies.com';
export const MAILNITIO_URL = 'https://mailnitio.com';
export const STUDYBRIDGE_URL = 'https://studybridge.mispartechnologies.com';

export const PRODUCTS: Product[] = [
  {
    id: 'biometrics',
    name: 'Mispar Biometrics',
    tagline: 'Face-recognition attendance and access',
    description:
      'Contactless attendance, check-in and access control built for African schools, churches and workplaces. No cards, no registers, no buddy punching.',
    highlights: ['Attendance in under a second', 'Works on phones, tablets and kiosks', 'Reports for admins and parents'],
    url: SCHOOL_URL,
    ctaLabel: 'Visit Mispar School',
    icon: ScanFace,
    accent: 'from-cyan to-cyan-dark',
    editions: [
      {
        name: 'School',
        description: 'Students and staff attendance',
        url: SCHOOL_URL,
        signInUrl: `${SCHOOL_URL}/auth`,
        registerUrl: `${SCHOOL_URL}/register`,
      },
      { name: 'Church', description: 'Members, first-timers and services' },
      { name: 'Corporate', description: 'Workforce check-in and shifts' },
    ],
  },
  {
    id: 'mailnitio',
    name: 'Mailnitio',
    tagline: 'Agentic customer service for email',
    description:
      'Connects to your Microsoft 365 or Gmail mailbox, replies to routine customer emails automatically and routes the rest to the right team as tickets.',
    highlights: ['Autopilot replies', 'Smart routing and team inbox with SLAs', 'Outbound campaigns with deliverability checks'],
    url: MAILNITIO_URL,
    ctaLabel: 'Visit mailnitio.com',
    icon: MailCheck,
    accent: 'from-violet-400 to-indigo-500',
  },
  {
    id: 'studybridge',
    name: 'StudyBridge',
    tagline: "Your route to a Master's abroad",
    description:
      "Matches Nigerian and African students to Master's programmes in the UK, Canada and the USA, based on grades, test scores, budget in naira and preferred city, with official application links.",
    highlights: ['Budgets shown in NGN first', 'Verified fees, deadlines and requirements', 'Links straight to official university pages'],
    url: STUDYBRIDGE_URL,
    ctaLabel: 'Visit StudyBridge',
    icon: GraduationCap,
    accent: 'from-orange-400 to-rose-500',
  },
];

export interface SignInEntry {
  /** e.g. "Mispar School". */
  label: string;
  signInUrl: string;
  registerUrl?: string;
}

/** Every product edition customers can sign in to, for the navbar "Sign in" menu. */
export function signInEntries(products: Product[] = PRODUCTS): SignInEntry[] {
  return products.flatMap((product) =>
    (product.editions ?? [])
      .filter((edition) => edition.signInUrl)
      .map((edition) => ({
        label: `Mispar ${edition.name}`,
        signInUrl: edition.signInUrl as string,
        registerUrl: edition.registerUrl,
      })),
  );
}
