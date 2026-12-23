import { describe, expect, test } from 'bun:test';
import { PRODUCTS, SCHOOL_URL, signInEntries, type Product } from './products';

describe('signInEntries', () => {
  test('lists the school sign-in and register pages from the catalog', () => {
    expect(signInEntries(PRODUCTS)).toContainEqual({
      label: 'Mispar School',
      signInUrl: `${SCHOOL_URL}/auth`,
      registerUrl: `${SCHOOL_URL}/register`,
    });
  });

  test('skips editions without a sign-in page (coming soon)', () => {
    const labels = signInEntries(PRODUCTS).map((e) => e.label);
    expect(labels).not.toContain('Mispar Church');
    expect(labels).not.toContain('Mispar Corporate');
  });

  test('products without editions contribute nothing', () => {
    const bare = { ...PRODUCTS[0], editions: undefined } as Product;
    expect(signInEntries([bare])).toEqual([]);
  });
});
