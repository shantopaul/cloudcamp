// BhangariGo - Neighbor Bundling & Collective Threshold Logic

export interface BundlingStatus {
  met: boolean;
  currentStops: number;
  minStops: number;
  currentKg: number;
  minKg: number;
  stopsNeeded: number;
  kgNeeded: number;
  progressPercent: number;
}

export interface SlotProgress {
  slotId: string;
  slotDate: string;
  currentStops: number;
  currentKg: number;
}

/**
 * Checks whether the neighborhood collection threshold is met for a zone/date/slot.
 */
export function checkBundlingThreshold(
  currentStops: number,
  currentKg: number,
  minStops: number = 3,
  minKg: number = 50
): BundlingStatus {
  const stopsMet = currentStops >= minStops;
  const kgMet = currentKg >= minKg;
  const met = stopsMet || kgMet; // met if either stops or weight threshold reached

  const stopsProgress = Math.min(100, (currentStops / minStops) * 100);
  const kgProgress = Math.min(100, (currentKg / minKg) * 100);
  const progressPercent = Math.round(Math.max(stopsProgress, kgProgress));

  return {
    met,
    currentStops,
    minStops,
    currentKg: Math.round(currentKg * 10) / 10,
    minKg,
    stopsNeeded: Math.max(0, minStops - currentStops),
    kgNeeded: Math.max(0, Math.round((minKg - currentKg) * 10) / 10),
    progressPercent,
  };
}

/**
 * Recommends an alternative slot in the same zone with the highest current progress
 * when a chosen slot does not meet the bundling threshold by cutoff time.
 */
export function suggestAlternativeSlot(
  slots: SlotProgress[],
  minStops: number = 3
): SlotProgress | null {
  if (!slots || slots.length === 0) return null;

  // Filter slots that have at least 1 booking and sort by stops/kg descending
  const candidates = [...slots]
    .filter((s) => s.currentStops > 0)
    .sort((a, b) => b.currentStops - a.currentStops || b.currentKg - a.currentKg);

  return candidates[0] ?? null;
}
