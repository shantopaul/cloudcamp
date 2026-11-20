// BhangariGo - Core Pricing Logic (Plain deterministic math, never from an LLM)

export const QUALITY_MULTIPLIERS = {
  A: 1.0,  // Clean & Dry (পরিষ্কার ও শুকনো)
  B: 0.85, // Average (মোটামুটি)
  C: 0.65, // Wet / Dirty / Damaged (ভেজা / নোংরা / ক্ষতিগ্রস্ত)
} as const;

export type QualityGrade = keyof typeof QUALITY_MULTIPLIERS;

export interface ItemCalculationInput {
  weightKg: number;
  ratePerKg: number;
  qualityGrade: QualityGrade | string;
}

/**
 * Calculates final price for an item weighed at the door.
 * price = weight_kg * (rate_per_kg * quality_multiplier)
 */
export function calculateItemPrice(
  weightKg: number,
  ratePerKg: number,
  qualityGrade: QualityGrade | string = 'B'
): number {
  if (!ratePerKg || ratePerKg <= 0) {
    throw new Error('Rate not set for this category. Pricing is blocked.');
  }
  if (weightKg < 0) {
    throw new Error('Weight cannot be negative.');
  }

  const multiplier = QUALITY_MULTIPLIERS[qualityGrade as QualityGrade] ?? 0.85;
  const effectiveRate = ratePerKg * multiplier;
  return Math.round(weightKg * effectiveRate * 100) / 100;
}

/**
 * Calculates estimated price range before pickup.
 * Accounts for uncertainty in household weight estimates (±20%) and quality grades (A vs C).
 */
export function calculateEstimatedRange(
  estimatedKg: number,
  ratePerKg: number,
  selectedGrade: QualityGrade | string = 'B'
): { min: number; max: number; baseRate: number } {
  if (!ratePerKg || ratePerKg <= 0) {
    return { min: 0, max: 0, baseRate: 0 };
  }

  const baseMultiplier = QUALITY_MULTIPLIERS[selectedGrade as QualityGrade] ?? 0.85;
  const baseRate = ratePerKg * baseMultiplier;

  // Min estimate: 80% weight * lower grade multiplier (C = 0.65)
  const min = Math.round(estimatedKg * 0.8 * (ratePerKg * 0.65) * 100) / 100;
  // Max estimate: 120% weight * top grade multiplier (A = 1.0)
  const max = Math.round(estimatedKg * 1.2 * (ratePerKg * 1.0) * 100) / 100;

  return { min, max, baseRate };
}

/**
 * Calculates total amount for multiple collected items.
 */
export function calculateTotalAmount(items: ItemCalculationInput[]): number {
  return items.reduce((sum, item) => sum + calculateItemPrice(item.weightKg, item.ratePerKg, item.qualityGrade), 0);
}

/**
 * Verifies whether a company rate is within the researched market reference range.
 */
export function isRateInMarketRange(rate: number, refMin: number, refMax: number): boolean {
  return rate >= refMin && rate <= refMax;
}

/**
 * Calculates percentage change between old and new rate.
 */
export function calculateChangePercent(oldRate: number, newRate: number): number {
  if (!oldRate || oldRate <= 0) return 100;
  return Math.round(((newRate - oldRate) / oldRate) * 1000) / 10;
}

/**
 * Calculates approximate CO2e saved in kg from recycled items.
 * Uses EPA WARM factors (converted to kg CO2e / kg recycled).
 */
export function calculateCO2eSaved(
  items: Array<{ categorySlug: string; weightKg: number }>,
  factors: Record<string, number>
): number {
  const total = items.reduce((sum, item) => {
    const factor = factors[item.categorySlug] ?? 1.5; // fallback average
    return sum + item.weightKg * factor;
  }, 0);
  return Math.round(total * 100) / 100;
}
