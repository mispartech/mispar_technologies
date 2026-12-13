/**
 * Generic list state ⇄ URL for the users and audit-log pages: string filters
 * plus page / page_size. Only non-empty, non-default values go in the URL;
 * any filter change resets to page 1.
 */

export const PAGE_SIZES = [25, 50, 100];
export const DEFAULT_PAGE_SIZE = 25;

export type ListState<K extends string> = Record<K, string> & { page: number; pageSize: number };

export function readListState<K extends string>(
  params: URLSearchParams,
  keys: readonly K[],
  allowed: Partial<Record<K, readonly string[]>> = {},
): ListState<K> {
  const state = {} as Record<K, string>;
  for (const key of keys) {
    const raw = (params.get(key) ?? '').trim();
    const options = allowed[key];
    state[key] = options && !options.includes(raw) ? '' : raw;
  }
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('page_size'));
  return {
    ...state,
    page: Number.isInteger(page) && page > 1 ? page : 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
  };
}

export function writeListState<K extends string>(state: ListState<K>, keys: readonly K[]): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of keys) if (state[key]) params.set(key, state[key]);
  if (state.page > 1) params.set('page', String(state.page));
  if (state.pageSize !== DEFAULT_PAGE_SIZE) params.set('page_size', String(state.pageSize));
  return params;
}

export function changeListState<K extends string>(state: ListState<K>, change: Partial<ListState<K>>): ListState<K> {
  const next = { ...state, ...change };
  if (!('page' in change)) (next as { page: number }).page = 1;
  return next;
}
