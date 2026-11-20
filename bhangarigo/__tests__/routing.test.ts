import { describe, it, expect } from 'vitest';
import {
  haversineDistance,
  nearestNeighborOrder,
  twoOptImprove,
  calculateTotalDistance,
  estimateTime,
} from '../src/lib/routing';

describe('Route Planning Engine', () => {
  // Known Dhaka coordinates
  const dhanmondi = { id: 's1', lat: 23.7465, lng: 90.3760 };
  const mohammadpur = { id: 's2', lat: 23.7658, lng: 90.3584 };
  const mirpur = { id: 's3', lat: 23.8041, lng: 90.3667 };
  const gulshan = { id: 's4', lat: 23.7925, lng: 90.4078 };

  it('calculates realistic Haversine distances in Dhaka', () => {
    // Dhanmondi to Mohammadpur is ~2.8 - 3.2 km straight line
    const dist = haversineDistance(dhanmondi.lat, dhanmondi.lng, mohammadpur.lat, mohammadpur.lng);
    expect(dist).toBeGreaterThan(2.0);
    expect(dist).toBeLessThan(4.0);
  });

  it('orders stops without duplicating or dropping any', () => {
    const stops = [dhanmondi, mirpur, mohammadpur, gulshan];
    const ordered = nearestNeighborOrder(stops);
    expect(ordered.length).toBe(stops.length);

    const ids = ordered.map((s) => s.id);
    expect(new Set(ids).size).toBe(stops.length);
    expect(ids).toContain('s1');
    expect(ids).toContain('s2');
    expect(ids).toContain('s3');
    expect(ids).toContain('s4');
  });

  it('2-opt optimization does not increase total route distance', () => {
    const stops = [dhanmondi, mirpur, mohammadpur, gulshan];
    const initial = nearestNeighborOrder(stops);
    const initialDist = calculateTotalDistance(initial);
    const optimized = twoOptImprove(initial);
    const optimizedDist = calculateTotalDistance(optimized);

    expect(optimizedDist).toBeLessThanOrEqual(initialDist + 0.001);
    expect(optimized.length).toBe(stops.length);
  });

  it('handles edge cases: single stop and empty array', () => {
    expect(nearestNeighborOrder([])).toEqual([]);
    expect(nearestNeighborOrder([dhanmondi]).length).toBe(1);
    expect(calculateTotalDistance([dhanmondi])).toBe(0);
  });

  it('estimates travel + service time plausibly', () => {
    // 15 km distance with 4 stops: (15/15)*60 = 60 mins + 4*10 = 40 mins -> 100 mins
    const minutes = estimateTime(15, 4);
    expect(minutes).toBe(100);
  });
});
