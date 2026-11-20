import { describe, it, expect } from 'vitest';
import {
  calculateItemPrice,
  calculateEstimatedRange,
  calculateTotalAmount,
  isRateInMarketRange,
  calculateChangePercent,
  calculateCO2eSaved,
  QUALITY_MULTIPLIERS,
} from '../src/lib/pricing';

describe('Pricing Engine', () => {
  it('Grade A returns full rate * weight (multiplier 1.0)', () => {
    const price = calculateItemPrice(10, 30, 'A');
    expect(price).toBe(300);
  });

  it('Grade B returns 0.85 * rate * weight', () => {
    const price = calculateItemPrice(10, 30, 'B');
    expect(price).toBe(255);
  });

  it('Grade C returns 0.65 * rate * weight', () => {
    const price = calculateItemPrice(10, 30, 'C');
    expect(price).toBe(195);
  });

  it('throws error when rate is not set (0 or negative)', () => {
    expect(() => calculateItemPrice(10, 0, 'A')).toThrow('Rate not set');
    expect(() => calculateItemPrice(10, -5, 'A')).toThrow('Rate not set');
  });

  it('throws error when weight is negative', () => {
    expect(() => calculateItemPrice(-2, 30, 'A')).toThrow('Weight cannot be negative');
  });

  it('calculates estimated range accounting for weight uncertainty and grade spread', () => {
    const range = calculateEstimatedRange(10, 30, 'B');
    // min: 10 * 0.8 * (30 * 0.65) = 156
    // max: 10 * 1.2 * (30 * 1.0) = 360
    expect(range.min).toBe(156);
    expect(range.max).toBe(360);
    expect(range.baseRate).toBe(25.5);
  });

  it('sums total amount correctly across multiple items', () => {
    const total = calculateTotalAmount([
      { weightKg: 10, ratePerKg: 30, qualityGrade: 'A' }, // 300
      { weightKg: 5, ratePerKg: 200, qualityGrade: 'B' }, // 5 * 170 = 850
      { weightKg: 2, ratePerKg: 10, qualityGrade: 'C' },  // 2 * 6.5 = 13
    ]);
    expect(total).toBe(1163);
  });

  it('detects if rate is within market reference range', () => {
    expect(isRateInMarketRange(30, 25, 40)).toBe(true);
    expect(isRateInMarketRange(20, 25, 40)).toBe(false);
    expect(isRateInMarketRange(50, 25, 40)).toBe(false);
  });

  it('calculates percentage rate change accurately', () => {
    expect(calculateChangePercent(30, 36)).toBe(20);
    expect(calculateChangePercent(30, 24)).toBe(-20);
  });

  it('calculates CO2e avoided using EPA WARM factors', () => {
    const factors = {
      newspaper: 3.064,
      aluminium: 10.063,
    };
    const co2e = calculateCO2eSaved(
      [
        { categorySlug: 'newspaper', weightKg: 10 },
        { categorySlug: 'aluminium', weightKg: 2 },
      ],
      factors
    );
    // 10 * 3.064 + 2 * 10.063 = 30.64 + 20.126 = 50.766 -> 50.77
    expect(co2e).toBe(50.77);
  });
});
