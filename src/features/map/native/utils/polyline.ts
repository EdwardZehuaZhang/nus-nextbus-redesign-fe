import polyline from '@mapbox/polyline';

// Safe-decode helper: wrap decode in try/catch but don't filter coordinates
export const tryDecodePolyline = (encoded?: string) => {
  if (!encoded) return [];
  try {
    const pts = polyline.decode(encoded);
    const decoded = Array.isArray(pts) && pts.length > 0
      ? pts.map(([lat, lng]) => ({ latitude: lat, longitude: lng }))
      : [];
    
    // Downsample if too many points to prevent OOM
    const MAX_POLYLINE_POINTS = 500;
    if (decoded.length > MAX_POLYLINE_POINTS) {
      const step = Math.ceil(decoded.length / MAX_POLYLINE_POINTS);
      return decoded.filter((_, index) => index % step === 0);
    }
    
    return decoded;
  } catch (err) {
    return [];
  }
};
