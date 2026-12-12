import { getAirport } from './airports';

export const EARTH_CIRCUMFERENCE_KM = 40075;

/** Great-circle distance in km. Slightly shorter than the real flight path, so label it "about". */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371, toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function routeKm(from: string, to: string): number {
  const a = getAirport(from), b = getAirport(to);
  if (!a || !b) return 0;
  return haversineKm(a.lat, a.lon, b.lat, b.lon);
}
