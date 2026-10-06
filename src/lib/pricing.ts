export const TIER_NAMES = ['Starter', 'Pro', 'Business', 'Custom'] as const;
export type TierName = typeof TIER_NAMES[number];
export type Vertical = 'schools' | 'church' | 'corporate';
export type Institution = 'secondary' | 'university';
export type SchoolBilling = 'term' | 'session';

export interface PricingPlan {
  name: TierName;
  positioning: string;
  scope: string;
  groups: { title: string; items: string[] }[];
  amount?: number;
  currency?: 'NGN' | 'USD';
  period?: 'term' | 'academic session' | 'quarter';
}

export const PRICING_NOTE = 'Indicative pricing. Final commercial terms depend on institution size, deployment model, camera infrastructure and implementation requirements.';

// Published Schools reference, inspected October 2026. Session totals have no discount.
export const SCHOOL_PRICES = {
  secondary: { term: { Starter: 300000, Pro: 900000 }, session: { Starter: 900000, Pro: 2700000 } },
  university: { session: { Pro: 1800000 } },
} as const;

const schools: PricingPlan[] = [
  { name: 'Starter', positioning: 'Single-campus attendance', scope: 'Up to approximately 500 students · single campus', groups: [
    { title: 'People & attendance', items: ['Student biometric attendance', 'Staff sign-in & sign-out', 'Parent notifications'] },
    { title: 'Cameras & insights', items: ['Phone, laptop & USB camera capture', 'Standard CSV / PDF reports', 'Basic attendance analytics'] },
  ] },
  { name: 'Pro', positioning: 'Multi-campus operations', scope: 'Thousands of students · up to 3 campuses', groups: [
    { title: 'People & attendance', items: ['Everything in Starter', 'Multiple teaching staff & departments', 'Bulk import & roster sync'] },
    { title: 'Cameras & insights', items: ['USB, classroom & small IP cameras', 'Department-level reports', 'Live monitoring & advanced analytics'] },
  ] },
  { name: 'Business', positioning: 'Campus-wide intelligence', scope: 'Campus-wide scale · faculty & department hierarchy', groups: [
    { title: 'People & attendance', items: ['Everything in Pro', 'Faculty & department hierarchy', 'Administrative dashboards & role management'] },
    { title: 'Cameras & insights', items: ['RTSP, ONVIF & existing CCTV', 'Campus-wide attendance reports', 'Custom branding', 'Predictive risk models · roadmap', 'API access · roadmap'] },
  ] },
  { name: 'Custom', positioning: 'Dedicated deployment', scope: 'Institution-specific campuses, classrooms & camera estate', groups: [
    { title: 'People & attendance', items: ['Tailored institutional rollout', 'Custom integrations', 'Dedicated support & contractual SLA'] },
    { title: 'Cameras & infrastructure', items: ['Unlimited campuses & cameras', 'Private cloud or on-premise', 'Multi-server & custom edge deployment'] },
  ] },
];

// Preserve established Church offers from the existing company pricing and billing pages.
const church: PricingPlan[] = [
  { name: 'Starter', amount: 50, currency: 'USD', period: 'quarter', positioning: 'Single congregation', scope: 'Up to 50 members · 1 admin · 1 department', groups: [
    { title: 'People & attendance', items: ['Member & staff attendance', 'Biometric attendance capture', 'Single ministry or attendance group'] },
    { title: 'Reports & support', items: ['Basic attendance logs & reports', 'Email attendance reports', 'Email support'] },
  ] },
  { name: 'Pro', amount: 75, currency: 'USD', period: 'quarter', positioning: 'Growing church communities', scope: 'Up to 200 members · up to 5 admins / managers', groups: [
    { title: 'People & attendance', items: ['Everything in Starter', 'Unlimited departments / ministries', 'Leadership attendance analytics'] },
    { title: 'Reports & support', items: ['CSV / PDF export & email reports', 'WhatsApp add-on: ₦20/member/month', 'Priority support'] },
  ] },
  { name: 'Business', amount: 120, currency: 'USD', period: 'quarter', positioning: 'Multi-branch congregations', scope: 'Unlimited members & admins', groups: [
    { title: 'People & attendance', items: ['Everything in Pro', 'Visitor tracking & review', 'Custom branding & activity audit trail'] },
    { title: 'Reports & support', items: ['Email & WhatsApp: first 500 members included', 'WhatsApp beyond 500: ₦20/member/month', 'API access & dedicated account manager'] },
  ] },
  { name: 'Custom', positioning: 'Connected church networks', scope: 'Branch, ministry & event requirements scoped with sales', groups: [
    { title: 'People & attendance', items: ['Multi-branch implementation planning', 'Event & attendance-group requirements', 'Leadership dashboard requirements'] },
    { title: 'Cameras & deployment', items: ['Biometric / camera integration assessment', 'Tailored reports & analytics', 'Deployment & training proposal'] },
  ] },
];

const corporate: PricingPlan[] = [
  { name: 'Starter', positioning: 'Employee attendance', scope: 'Workforce preview', groups: [{ title: 'Preview capabilities', items: ['Employee attendance', 'Departments', 'Workforce recognition'] }] },
  { name: 'Pro', positioning: 'Workforce operations', scope: 'Operations preview', groups: [{ title: 'Preview capabilities', items: ['Shifts', 'Real-time monitoring', 'Workforce analytics'] }] },
  { name: 'Business', positioning: 'Connected workplaces', scope: 'Infrastructure preview', groups: [{ title: 'Preview capabilities', items: ['Camera integration', 'Workforce analytics', 'Real-time monitoring'] }] },
  { name: 'Custom', positioning: 'Enterprise deployment', scope: 'Enterprise preview', groups: [{ title: 'Preview capabilities', items: ['Enterprise deployment', 'Camera integration', 'Workforce recognition'] }] },
];

export function getPricingPlans(vertical: Vertical, institution: Institution = 'secondary', billing: SchoolBilling = 'term'): PricingPlan[] {
  if (vertical === 'church') return church;
  if (vertical === 'corporate') return corporate;
  return schools.map(plan => {
    const amount = institution === 'university'
      ? (plan.name === 'Pro' ? SCHOOL_PRICES.university.session.Pro : undefined)
      : (plan.name === 'Starter' || plan.name === 'Pro' ? SCHOOL_PRICES.secondary[billing][plan.name] : undefined);
    return { ...plan, amount, currency: 'NGN', period: institution === 'university' || billing === 'session' ? 'academic session' : 'term',
      scope: institution === 'university' && plan.name === 'Starter' ? 'Small-campus requirements · assessed individually' : plan.scope };
  });
}

export function formatPlanPrice(plan: PricingPlan): string {
  if (plan.amount === undefined) return 'Contact sales';
  return `${plan.currency === 'NGN' ? '₦' : '$'}${plan.amount.toLocaleString('en-US')}`;
}