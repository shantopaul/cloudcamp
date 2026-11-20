import { describe, it, expect } from 'vitest';
import { checkBundlingThreshold, suggestAlternativeSlot } from '../src/lib/bundling';

describe('Neighbor Bundling Engine', () => {
  it('identifies unfulfilled threshold when below both stop and kg requirements', () => {
    const status = checkBundlingThreshold(1, 15, 3, 50);
    expect(status.met).toBe(false);
    expect(status.stopsNeeded).toBe(2);
    expect(status.kgNeeded).toBe(35);
    expect(status.progressPercent).toBe(33); // 1/3 ~ 33%
  });

  it('confirms threshold when stop count is reached even if kg is lower', () => {
    const status = checkBundlingThreshold(3, 20, 3, 50);
    expect(status.met).toBe(true);
    expect(status.stopsNeeded).toBe(0);
    expect(status.progressPercent).toBe(100);
  });

  it('confirms threshold when kg threshold is reached even if stops are fewer', () => {
    const status = checkBundlingThreshold(1, 65, 3, 50);
    expect(status.met).toBe(true);
    expect(status.kgNeeded).toBe(0);
    expect(status.progressPercent).toBe(100);
  });

  it('suggests the alternative slot with highest community momentum', () => {
    const slots = [
      { slotId: 'morning', slotDate: '2026-11-21', currentStops: 1, currentKg: 10 },
      { slotId: 'midday', slotDate: '2026-11-21', currentStops: 2, currentKg: 40 },
      { slotId: 'afternoon', slotDate: '2026-11-21', currentStops: 0, currentKg: 0 },
    ];
    const best = suggestAlternativeSlot(slots, 3);
    expect(best).not.toBeNull();
    expect(best?.slotId).toBe('midday');
  });

  it('returns null if no alternative slots have bookings', () => {
    const emptySlots = [
      { slotId: 'morning', slotDate: '2026-11-21', currentStops: 0, currentKg: 0 },
    ];
    expect(suggestAlternativeSlot(emptySlots)).toBeNull();
  });
});
