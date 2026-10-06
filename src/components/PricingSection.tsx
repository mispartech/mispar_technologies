import React, { useState } from 'react';
import { ArrowUpRight, Building2, Camera, Check, Church, Clock, GraduationCap, Layers3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPlanPrice, getPricingPlans, PRICING_NOTE, type Institution, type SchoolBilling, type Vertical } from '@/lib/pricing';

const solutions = [
  { id: 'schools' as const, label: 'Schools', icon: GraduationCap },
  { id: 'church' as const, label: 'Church', icon: Church },
  { id: 'corporate' as const, label: 'Corporate', icon: Building2 },
];

const context = {
  schools: { title: 'Mispar Schools', description: 'Student and staff attendance, from a single classroom to a connected campus network.', unit: 'Students · staff · campuses · classrooms' },
  church: { title: 'Mispar Church', description: 'Attendance and community insight for congregations, ministries and church branches.', unit: 'Members · staff · ministries · branches' },
  corporate: { title: 'Mispar Corporate', description: 'A preview of connected attendance and workforce intelligence for modern organisations.', unit: 'Employees · departments · shifts · workplaces' },
};

const PricingSection = () => {
  const [vertical, setVertical] = useState<Vertical>('schools');
  const [institution, setInstitution] = useState<Institution>('secondary');
  const [billing, setBilling] = useState<SchoolBilling>('term');
  const plans = getPricingPlans(vertical, institution, billing);
  const isComingSoon = vertical === 'corporate';
  const active = context[vertical];

  return (
    <section id="pricing" className="mispar-pricing bg-background text-foreground py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <header className="max-w-3xl mx-auto text-center mb-8">
          <p className="text-primary text-xs font-semibold uppercase tracking-widest mb-4">One framework. Three solutions.</p>
          <h2 className="pricing-heading text-3xl md:text-4xl font-bold mb-4">Choose your Mispar solution</h2>
          <p className="text-muted-foreground text-base leading-relaxed">Starter, Pro, Business and Custom — priced around the people, infrastructure and deployment your organisation needs.</p>
        </header>

        <div role="radiogroup" aria-label="Mispar solution" className="grid grid-cols-3 max-w-xl mx-auto border border-border rounded-lg p-1 gap-1 mb-10 bg-card">
          {solutions.map(({ id, label, icon: Icon }) => (
            <Button key={id} role="radio" aria-checked={vertical === id} variant={vertical === id ? 'default' : 'ghost'} onClick={() => setVertical(id)} className="h-auto min-h-12 px-2 py-3 flex-col sm:flex-row gap-1.5">
              <Icon className="h-4 w-4" /><span>{label}</span>
            </Button>
          ))}
        </div>

        <div className="border-t border-border pt-8 mb-8 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center flex-wrap gap-3 mb-3">
              <h3 className="text-2xl font-bold">{active.title}</h3>
              {isComingSoon && <span className="text-xs text-primary border border-primary/30 px-2.5 py-1 rounded-md">Coming Soon</span>}
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">{active.description}</p>
            <p className="text-primary text-xs mt-3">{active.unit}</p>
          </div>
          {vertical === 'schools' && (
            <div className="flex flex-col gap-3 lg:items-end">
              <div role="radiogroup" aria-label="Institution type" className="flex flex-wrap gap-1 p-1 border border-border rounded-lg bg-card">
                <Button role="radio" aria-checked={institution === 'secondary'} variant={institution === 'secondary' ? 'default' : 'ghost'} onClick={() => setInstitution('secondary')} className="min-h-11 text-xs">Secondary schools</Button>
                <Button role="radio" aria-checked={institution === 'university'} variant={institution === 'university' ? 'default' : 'ghost'} onClick={() => setInstitution('university')} className="min-h-11 text-xs">Universities & colleges</Button>
              </div>
              {institution === 'secondary' ? (
                <div role="radiogroup" aria-label="School billing period" className="flex flex-wrap gap-1">
                  <Button role="radio" aria-checked={billing === 'term'} variant={billing === 'term' ? 'secondary' : 'ghost'} onClick={() => setBilling('term')} className="min-h-11 text-xs">Per Term</Button>
                  <Button role="radio" aria-checked={billing === 'session'} variant={billing === 'session' ? 'secondary' : 'ghost'} onClick={() => setBilling('session')} className="min-h-11 text-xs">Per Academic Session</Button>
                </div>
              ) : <p className="text-xs text-muted-foreground">Per Academic Session · 2 semesters · no discount applied</p>}
            </div>
          )}
          {vertical === 'church' && <p className="text-sm text-muted-foreground lg:pt-2">Billed quarterly · USD</p>}
        </div>

        <div className="relative">
          <div aria-hidden={isComingSoon || undefined} className={`grid md:grid-cols-2 xl:grid-cols-4 gap-4 ${isComingSoon ? 'blur-sm opacity-25 select-none pointer-events-none' : ''}`}>
            {plans.map(plan => (
              <article key={plan.name} className={`rounded-lg border bg-card p-6 flex flex-col ${plan.name === 'Pro' ? 'border-primary pricing-featured' : 'border-border'}`}>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <h4 className="text-xl font-bold">{plan.name}</h4>
                  {plan.name === 'Pro' && !isComingSoon && <Layers3 aria-hidden="true" className="w-5 h-5 text-primary" />}
                </div>
                <p className="text-xs uppercase tracking-wider text-primary font-semibold min-h-8">{plan.positioning}</p>
                <div className="mt-4 mb-2 min-h-14">
                  <p className="text-3xl font-semibold break-words">{isComingSoon ? 'Coming Soon' : formatPlanPrice(plan)}</p>
                  {plan.amount !== undefined && <p className="text-sm text-muted-foreground mt-1">/ {plan.period}</p>}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed min-h-12 mb-5">{plan.scope}</p>
                <div className="border-t border-border pt-5 flex-1 space-y-6">
                  {plan.groups.map(group => (
                    <div key={group.title}>
                      <p className="text-xs font-semibold mb-3">{group.title}</p>
                      <ul className="space-y-3">
                        {group.items.map(item => <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"><Check aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-0.5" /><span>{item}</span></li>)}
                      </ul>
                    </div>
                  ))}
                </div>
                {!isComingSoon && <Button asChild variant={plan.name === 'Pro' ? 'default' : 'outline'} className="w-full mt-7 min-h-11">
                  <a href={`mailto:sales@mispartechnologies.com?subject=${encodeURIComponent(`${active.title} ${plan.name} pricing enquiry${vertical === 'schools' ? ` — ${institution === 'secondary' ? 'Secondary school' : 'University / college'}` : ''}`)}`}>
                    {plan.amount === undefined ? 'Discuss requirements' : 'Talk to sales'}<ArrowUpRight />
                  </a>
                </Button>}
              </article>
            ))}
          </div>
          {isComingSoon && <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="text-center max-w-md">
              <Clock className="h-8 w-8 text-primary mx-auto mb-4" aria-hidden="true" />
              <p className="text-xs text-primary uppercase tracking-widest mb-3">Mispar Corporate</p>
              <h4 className="text-3xl md:text-4xl font-bold mb-4">Coming Soon</h4>
              <p className="text-muted-foreground text-sm leading-relaxed">Corporate is not yet publicly launched. Pricing and final plan capabilities will be announced at launch.</p>
            </div>
          </div>}
        </div>

        <div aria-live="polite" className="mt-6 text-sm text-muted-foreground leading-relaxed">
          {vertical === 'schools' && <p className="mb-2">{institution === 'secondary' ? billing === 'session' ? 'Nigerian institutions · academic session billed as 3 terms, with no discount applied.' : 'Indicative NGN pricing for Nigerian institutions, billed per term.' : 'University Pro pricing covers an academic session of 2 semesters. Other deployments are quoted individually.'}</p>}
          <p>{PRICING_NOTE}</p>
        </div>

        {isComingSoon ? (
          <div className="mt-10 pt-8 border-t border-border">
            <h4 className="text-base font-semibold mb-5">Corporate preview capabilities</h4>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 text-sm text-muted-foreground">
              {['Employee attendance', 'Departments', 'Shifts', 'Workforce recognition', 'Real-time monitoring', 'Workforce analytics', 'Camera integration', 'Enterprise deployment'].map(item => <li key={item} className="flex items-center gap-2"><Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />{item}</li>)}
            </ul>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8 mt-12 pt-8 border-t border-border">
            <div><Camera className="w-5 h-5 text-primary mb-3" /><h4 className="text-base font-semibold mb-2">Camera infrastructure</h4><p className="text-sm text-muted-foreground leading-relaxed">Phone and USB capture through to IP / RTSP and existing CCTV. Compatibility, installation and camera count are assessed for your deployment.</p></div>
            <div><Building2 className="w-5 h-5 text-primary mb-3" /><h4 className="text-base font-semibold mb-2">Deployment & implementation</h4><p className="text-sm text-muted-foreground leading-relaxed">Cloud, private cloud or on-premise requirements shape the proposal, alongside configuration, onboarding and staff training.</p></div>
            <div><Layers3 className="w-5 h-5 text-primary mb-3" /><h4 className="text-base font-semibold mb-2">Tailored intelligence</h4><p className="text-sm text-muted-foreground leading-relaxed">Custom dashboards, analytics and reporting are scoped around your institution. Hardware and implementation costs are confirmed separately.</p>
              {vertical === 'schools' && <Button asChild variant="link" className="px-0 mt-2 h-auto min-h-11"><a href="https://school.mispartechnologies.com/pricing" target="_blank" rel="noopener noreferrer">Explore school deployment details<ArrowUpRight /></a></Button>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PricingSection;
