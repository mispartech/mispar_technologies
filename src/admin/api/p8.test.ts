import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ApiError } from '@/lib/api/httpCore';
import EngineOffBanner from '../components/EngineOffBanner';
import { Metric } from '../components/bits';
import { changeListState, readListState, writeListState } from '../urlState';
import { actionErrorMessage } from './actions';
import { isComingSoon, isComingSoonData, isComingSoonError } from './comingSoon';
import { staffFieldError, staffRequestBody, validateStaffForm, validateStatDraft } from './forms';
import { durationDisplay, numberDisplay, rateDisplay } from './metrics';

describe('coming-soon detection', () => {
  test('flag in the GET payload', () => {
    expect(isComingSoonData({ coming_soon: true, results: [] })).toBe(true);
    expect(isComingSoonData({ coming_soon: false, results: [] })).toBe(false);
    expect(isComingSoonData({ results: [{ id: 1 }] })).toBe(false);
    expect(isComingSoonData(null)).toBe(false);
  });
  test('501 or coming_soon code', () => {
    expect(isComingSoonError(new ApiError(501, 'coming_soon', 'later'))).toBe(true);
    expect(isComingSoonError(new ApiError(501, 'server_error', 'x'))).toBe(true);
    expect(isComingSoonError(new ApiError(500, 'server_error', 'x'))).toBe(false);
    expect(isComingSoonError(new Error('x'))).toBe(false);
    expect(isComingSoon(undefined, new ApiError(501, 'coming_soon', ''))).toBe(true);
  });
});

describe('engine-disabled rendering', () => {
  test('null metrics are a dash with the reason, never NaN or undefined', () => {
    expect(rateDisplay(null, 'engine_disabled')).toEqual({ text: '—', title: 'The face engine is switched off.' });
    expect(numberDisplay(undefined, 'latency_not_recorded', ' ms').text).toBe('—');
    expect(numberDisplay(NaN).text).toBe('—');
    expect(rateDisplay(0.5).text).toBe('50%');
    expect(rateDisplay(0).text).toBe('0%');
    expect(numberDisplay(120, null, ' ms').text).toBe('120 ms');
    expect(durationDisplay(null)).toBe('—');
    expect(durationDisplay(90061)).toBe('1d 1h');
  });
  test('banner shows only when disabled, and metric markup carries the reason', () => {
    expect(renderToStaticMarkup(createElement(EngineOffBanner, { state: 'disabled' }))).toContain('Face engine is switched off');
    expect(renderToStaticMarkup(createElement(EngineOffBanner, { state: 'enabled' }))).toBe('');
    const html = renderToStaticMarkup(createElement(Metric, { display: rateDisplay(null, 'engine_disabled') }));
    expect(html).toContain('—');
    expect(html).toContain('The face engine is switched off.');
    expect(html).not.toMatch(/NaN|undefined/);
  });
});

describe('P8 error-code mapping', () => {
  const cases: [number, string, string][] = [
    [403, 'account_disabled', 'disabled'],
    [400, 'no_pending_invite', 'no pending invitation'],
    [429, 'throttled', 'Wait a few minutes'],
    [403, 'admin_scope_forbidden', "don't have access"],
    [400, 'cannot_disable_self', 'your own account'],
    [400, 'last_global_admin', 'last active global admin'],
    [400, 'scope_required', 'scope'],
    [404, 'user_not_found', 'No Mispar account'],
  ];
  for (const [status, code, text] of cases) {
    test(code, () => expect(actionErrorMessage(new ApiError(status, code, 'raw'))).toContain(text));
  }
  test('staff form errors land on the right field', () => {
    expect(staffFieldError(new ApiError(404, 'user_not_found', 'x')).field).toBe('password');
    expect(staffFieldError(new ApiError(400, 'validation_error', 'password: too short')).field).toBe('password');
    expect(staffFieldError(new ApiError(400, 'scope_required', 'x')).field).toBe('scope');
    expect(staffFieldError(new ApiError(400, 'last_global_admin', 'x')).field).toBe('form');
  });
  test('admin roles map to scope and verticals', () => {
    expect(staffRequestBody({ email: ' a@b.co ', role: 'super_admin', password: '' })).toEqual({ email: 'a@b.co', scope: 'GLOBAL' });
    expect(staffRequestBody({ email: 'a@b.co', role: 'church', password: 'longenough' })).toEqual({
      email: 'a@b.co',
      scope: 'VERTICAL',
      verticals: ['church'],
      password: 'longenough',
    });
  });
  test('add-admin form is validated', () => {
    expect(validateStaffForm({ email: 'a@b.co', password: '' })).toBeNull();
    expect(validateStaffForm({ email: 'nope', password: '' })).toContain('email');
    expect(validateStaffForm({ email: 'a@b.co', password: 'short' })).toContain('8 characters');
  });
  test('public stat drafts are validated like the backend', () => {
    expect(validateStatDraft({ label: 'Accuracy', value: '99%' })).toBeNull();
    expect(validateStatDraft({ label: ' ', value: '99%' })).toContain('Label');
    expect(validateStatDraft({ label: 'A', value: 'x'.repeat(33) })).toContain('32');
  });
});

describe('list URL state', () => {
  const KEYS = ['q', 'domain'] as const;
  test('round trip, junk ignored, filter change resets page', () => {
    const state = readListState(new URLSearchParams('q=ada&domain=mars&page=3&page_size=50'), KEYS, { domain: ['school'] });
    expect(state).toEqual({ q: 'ada', domain: '', page: 3, pageSize: 50 });
    expect(writeListState(state, KEYS).toString()).toBe('q=ada&page=3&page_size=50');
    expect(changeListState(state, { domain: 'school' }).page).toBe(1);
    expect(changeListState(state, { page: 4 }).page).toBe(4);
  });
});

describe('vertical console links', () => {
  test('point at the live consoles', async () => {
    const { verticalAdminUrl } = await import('../adminConfig');
    expect(verticalAdminUrl('school')).toBe('https://schools-mispartech.vercel.app/admin');
    expect(verticalAdminUrl('CHURCH')).toBe('https://church-mispartechnologies.vercel.app/admin');
    expect(verticalAdminUrl('corporate')).toBe('https://corporate-mispartechnologies.vercel.app/admin');
  });
});
