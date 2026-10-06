import { describe, expect, test } from 'bun:test';
import { getPricingPlans, TIER_NAMES } from './pricing';

describe('verified indicative pricing', () => {
  test('all verticals use Starter, Pro, Business, Custom', () => {
    for (const vertical of ['schools', 'church', 'corporate'] as const) {
      expect(getPricingPlans(vertical).map(plan => plan.name)).toEqual([...TIER_NAMES]);
    }
  });
  test('secondary term prices match the published reference', () => {
    expect(getPricingPlans('schools').map(plan => plan.amount)).toEqual([300000, 900000, undefined, undefined]);
  });
  test('secondary session totals have no invented discount', () => {
    expect(getPricingPlans('schools', 'secondary', 'session').map(plan => plan.amount)).toEqual([900000, 2700000, undefined, undefined]);
  });
  test('university Pro is priced per academic session; unpriced tiers require a quote', () => {
    const plans = getPricingPlans('schools', 'university');
    expect(plans.map(plan => plan.amount)).toEqual([undefined, 1800000, undefined, undefined]);
    expect(plans[1]?.period).toBe('academic session');
  });
  test('Church retains established quarterly prices', () => {
    expect(getPricingPlans('church').map(plan => plan.amount)).toEqual([50, 75, 120, undefined]);
    expect(getPricingPlans('church')[0]?.period).toBe('quarter');
  });
  test('Corporate never publishes a fixed price', () => {
    expect(getPricingPlans('corporate').map(plan => plan.amount)).toEqual([undefined, undefined, undefined, undefined]);
  });
});