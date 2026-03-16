import { describe, it, expect } from 'vitest';
import { cn, formatPrice, pluralize } from './utils';

describe('cn', () => {
  it('should merge class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('should handle conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
  });

  it('should merge tailwind classes correctly', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });
});

describe('formatPrice', () => {
  it('should format price in rubles', () => {
    const result = formatPrice(5990);
    expect(result).toContain('5');
    expect(result).toContain('990');
  });

  it('should handle zero', () => {
    const result = formatPrice(0);
    expect(result).toContain('0');
  });
});

describe('pluralize', () => {
  it('should return singular for 1', () => {
    expect(pluralize(1, 'товар', 'товара', 'товаров')).toBe('1 товар');
  });

  it('should return few for 2-4', () => {
    expect(pluralize(3, 'товар', 'товара', 'товаров')).toBe('3 товара');
  });

  it('should return many for 5+', () => {
    expect(pluralize(10, 'товар', 'товара', 'товаров')).toBe('10 товаров');
  });

  it('should handle teens correctly', () => {
    expect(pluralize(11, 'товар', 'товара', 'товаров')).toBe('11 товаров');
    expect(pluralize(12, 'товар', 'товара', 'товаров')).toBe('12 товаров');
  });
});
