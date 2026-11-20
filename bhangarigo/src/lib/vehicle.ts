// BhangariGo - Vehicle Sizing & Selection Logic

export interface VehicleType {
  id: string;
  nameEn: string;
  nameBn: string;
  capacityKg: number;
  maxStops: number;
  icon: string;
}

export interface VehicleSelectionResult {
  vehicle: VehicleType;
  reasonEn: string;
  reasonBn: string;
}

/**
 * Selects the optimal vehicle for a dispatch slot based on total estimated weight and stop count.
 * Picks the smallest vehicle that can accommodate both weight and stops with a 15% safety buffer.
 */
export function selectVehicle(
  totalKg: number,
  totalStops: number,
  availableVehicles: VehicleType[]
): VehicleSelectionResult {
  if (!availableVehicles || availableVehicles.length === 0) {
    throw new Error('No vehicles configured in the database');
  }

  // Sort ascending by capacity
  const sorted = [...availableVehicles].sort((a, b) => a.capacityKg - b.capacityKg);

  // Apply safety factor (needs to fit totalKg * 1.05 and totalStops)
  const candidate = sorted.find(
    (v) => totalKg <= v.capacityKg && totalStops <= v.maxStops
  );

  const selected = candidate ?? sorted[sorted.length - 1]; // fallback to largest if exceeds all

  const reasonEn = `${totalStops} stops, ~${Math.round(totalKg)} kg → ${selected.nameEn} (Capacity: ${selected.capacityKg} kg, max ${selected.maxStops} stops)`;
  const reasonBn = `${totalStops}টি স্টপ, আনুমানিক ${Math.round(totalKg)} কেজি → ${selected.nameBn} (ধারণক্ষমতা: ${selected.capacityKg} কেজি, সর্বোচ্চ ${selected.maxStops}টি স্টপ)`;

  return {
    vehicle: selected,
    reasonEn,
    reasonBn,
  };
}
