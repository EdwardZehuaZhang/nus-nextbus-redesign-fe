/**
 * Calculate scale for landmark markers based on zoom level
 * Matches web version behavior (zoom levels now aligned)
 * Reduced base scale to 0.7 for important markers
 */
export const getLandmarkScale = (zoom: number): number => {
  if (zoom <= 14) return 0.49;
  else if (zoom <= 15) return 0.595;
  else if (zoom === 16) return 0.7;
  else if (zoom === 17) return 0.805;
  else if (zoom === 18) return 0.91;
  else return 1.05;
};

/**
 * Calculate scale for circular markers (sports and printers) based on zoom level
 * Smaller than landmarks
 */
export const getCircularMarkerScale = (zoom: number): number => {
  if (zoom <= 14) return 0.6;
  else if (zoom <= 15) return 0.75;
  else if (zoom === 16) return 0.9;
  else if (zoom === 17) return 1.0;
  else if (zoom === 18) return 1.15;
  else return 1.3;
};

/**
 * Memoized Bus Stop Label Marker Component
 * Prevents unnecessary re-renders during map pans/zooms by isolating label rendering logic
 */
/**
 * Bucket zoom levels for label sizing to reduce SVG regenerations
 * Instead of smooth font size changes, use discrete buckets that only change at thresholds
 * This prevents expensive SVG regeneration on every 0.1 zoom increment
 * Returns: { fontSize, strokeWidth, zoomBucket } where zoomBucket is discrete
 */
export const getLabelSizeByZoomBucket = (zoomLevel: number): { fontSize: number; strokeWidth: number; zoomBucket: number } => {
  if (zoomLevel <= 16) {
    // Bucket 1: zoom <= 16
    return { fontSize: 12, strokeWidth: 3, zoomBucket: 1 };
  } else if (zoomLevel === 17) {
    // Bucket 2: zoom 17
    return { fontSize: 14, strokeWidth: 3.3, zoomBucket: 2 };
  } else if (zoomLevel === 18) {
    // Bucket 3: zoom 18
    return { fontSize: 16, strokeWidth: 3.6, zoomBucket: 3 };
  } else {
    // Bucket 4: zoom > 18
    return { fontSize: 18, strokeWidth: 4, zoomBucket: 4 };
  }
};
