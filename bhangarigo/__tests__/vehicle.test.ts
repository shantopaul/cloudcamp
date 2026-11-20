import { describe, it, expect } from 'vitest';
import { selectVehicle, VehicleType } from '../src/lib/vehicle';

describe('Vehicle Sizing Engine', () => {
  const vehicles: VehicleType[] = [
    { id: 'rickshaw_van', nameEn: 'Rickshaw Van', nameBn: 'রিকশা ভ্যান', capacityKg: 150, maxStops: 8, icon: '🛺' },
    { id: 'small_pickup', nameEn: 'Small Pickup', nameBn: 'ছোট পিকআপ', capacityKg: 500, maxStops: 15, icon: '🚛' },
    { id: 'covered_van', nameEn: 'Covered Van', nameBn: 'কাভার্ড ভ্যান', capacityKg: 1500, maxStops: 25, icon: '🚚' },
  ];

  it('selects Rickshaw Van for light volume and low stop count', () => {
    const res = selectVehicle(80, 5, vehicles);
    expect(res.vehicle.id).toBe('rickshaw_van');
    expect(res.reasonEn).toContain('Rickshaw Van');
    expect(res.reasonBn).toContain('রিকশা ভ্যান');
  });

  it('selects Small Pickup when weight exceeds Rickshaw Van capacity', () => {
    const res = selectVehicle(260, 12, vehicles);
    expect(res.vehicle.id).toBe('small_pickup');
    expect(res.reasonEn).toContain('Small Pickup');
  });

  it('selects Covered Van for heavy or high stop count loads', () => {
    const res = selectVehicle(850, 18, vehicles);
    expect(res.vehicle.id).toBe('covered_van');
    expect(res.reasonEn).toContain('Covered Van');
  });

  it('falls back to largest vehicle when exceeding all standard limits', () => {
    const res = selectVehicle(2000, 30, vehicles);
    expect(res.vehicle.id).toBe('covered_van');
  });

  it('throws error when no vehicles available', () => {
    expect(() => selectVehicle(100, 5, [])).toThrow('No vehicles configured');
  });
});
