import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  Cpu,
  CreditCard,
  Flag,
  Gauge,
  Globe2,
  HeartPulse,
  LayoutGrid,
  LifeBuoy,
  Megaphone,
  ScrollText,
  UserCog,
  Users,
} from 'lucide-react';

export interface AdminNavItem {
  /** Path under /admin ("" is the overview). */
  path: string;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { path: '', label: 'Overview', icon: Gauge },
  { path: 'verticals', label: 'Verticals', icon: LayoutGrid },
  { path: 'organizations', label: 'Organizations', icon: Building2 },
  { path: 'users', label: 'Users', icon: Users },
  { path: 'face-engine', label: 'Face engine', icon: Cpu },
  { path: 'system-health', label: 'System health', icon: HeartPulse },
  { path: 'audit-log', label: 'Audit log', icon: ScrollText },
  { path: 'public-stats', label: 'Public stats', icon: Globe2 },
  { path: 'staff', label: 'Admin management', icon: UserCog },
];

export const ADMIN_COMING_SOON_NAV: AdminNavItem[] = [
  { path: 'billing', label: 'Billing', icon: CreditCard },
  { path: 'support', label: 'Support requests', icon: LifeBuoy },
  { path: 'announcements', label: 'Announcements', icon: Megaphone },
  { path: 'feature-flags', label: 'Feature flags', icon: Flag },
];
