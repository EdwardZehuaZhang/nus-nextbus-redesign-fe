/**
 * Create a cache key for bearing calculations to memoize results
 * Rounds coordinates to 4 decimal places (~11 meters precision)
 */
export const createBearingCacheKey = (
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): string => {
  const round = (n: number) => Math.round(n * 10000) / 10000;
  return `${round(from.lat)},${round(from.lng)}-${round(to.lat)},${round(to.lng)}`;
};
