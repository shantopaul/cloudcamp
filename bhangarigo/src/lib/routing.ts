// BhangariGo - Route Planner (Greedy Nearest Neighbor + 2-opt local search + Haversine fallback)

export interface GeoPoint {
  id: string;
  lat: number;
  lng: number;
  address?: string;
  stopNumber?: number;
}

/**
 * Calculates Haversine great-circle distance between two coordinates in kilometers.
 */
export function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 1000) / 1000;
}

/**
 * Calculates total route path distance for an ordered list of points.
 */
export function calculateTotalDistance(points: Array<{ lat: number; lng: number }>): number {
  if (points.length <= 1) return 0;
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += haversineDistance(points[i].lat, points[i].lng, points[i + 1].lat, points[i + 1].lng);
  }
  return Math.round(total * 100) / 100;
}

/**
 * Nearest-Neighbor Greedy Heuristic to build initial route.
 */
export function nearestNeighborOrder<T extends GeoPoint>(stops: T[], startPoint?: { lat: number; lng: number }): T[] {
  if (stops.length <= 1) return [...stops];

  const unvisited = [...stops];
  const ordered: T[] = [];

  let currentLat = startPoint?.lat ?? stops[0].lat;
  let currentLng = startPoint?.lng ?? stops[0].lng;

  // If no explicit start point, pick the first stop
  if (!startPoint) {
    ordered.push(unvisited.shift()!);
    currentLat = ordered[0].lat;
    currentLng = ordered[0].lng;
  }

  while (unvisited.length > 0) {
    let nearestIdx = 0;
    let minDist = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const dist = haversineDistance(currentLat, currentLng, unvisited[i].lat, unvisited[i].lng);
      if (dist < minDist) {
        minDist = dist;
        nearestIdx = i;
      }
    }

    const nextStop = unvisited.splice(nearestIdx, 1)[0];
    ordered.push(nextStop);
    currentLat = nextStop.lat;
    currentLng = nextStop.lng;
  }

  return ordered.map((s, idx) => ({ ...s, stopNumber: idx + 1 }));
}

/**
 * 2-opt local search improvement over an initial ordering.
 */
export function twoOptImprove<T extends GeoPoint>(stops: T[]): T[] {
  if (stops.length <= 3) return [...stops];

  let route = [...stops];
  let improved = true;
  let iterations = 0;
  const maxIterations = 50;

  while (improved && iterations < maxIterations) {
    improved = false;
    iterations++;

    for (let i = 0; i < route.length - 2; i++) {
      for (let k = i + 1; k < route.length - 1; k++) {
        const d1 = haversineDistance(route[i].lat, route[i].lng, route[i + 1].lat, route[i + 1].lng);
        const d2 = haversineDistance(route[k].lat, route[k].lng, route[k + 1].lat, route[k + 1].lng);

        const newD1 = haversineDistance(route[i].lat, route[i].lng, route[k].lat, route[k].lng);
        const newD2 = haversineDistance(route[i + 1].lat, route[i + 1].lng, route[k + 1].lat, route[k + 1].lng);

        if (newD1 + newD2 < d1 + d2 - 0.001) {
          // Reverse sub-route between i+1 and k
          const sub = route.slice(i + 1, k + 1).reverse();
          route = [...route.slice(0, i + 1), ...sub, ...route.slice(k + 1)];
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }

  return route.map((s, idx) => ({ ...s, stopNumber: idx + 1 }));
}

/**
 * Estimates travel time in minutes based on total distance and stop count.
 * Assumes average urban speed 15 km/h for vans/rickshaws + 10 mins per stop for weighing.
 */
export function estimateTime(distanceKm: number, stopsCount: number): number {
  const travelMinutes = (distanceKm / 15) * 60;
  const serviceMinutes = stopsCount * 10;
  return Math.round(travelMinutes + serviceMinutes);
}
