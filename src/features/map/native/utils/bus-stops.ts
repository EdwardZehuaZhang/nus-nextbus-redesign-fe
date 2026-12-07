// Helper function to determine if label should be below (south) based on nearby stops
export const shouldLabelBelow = (stop: any, allStops: any[]): boolean => {
  // Find nearby stops (within ~50 meters / 0.0005 degrees)
  const nearbyStops = allStops.filter((otherStop: any) => {
    if (otherStop.name === stop.name) return false;
    const latDiff = Math.abs(otherStop.latitude - stop.latitude);
    const lngDiff = Math.abs(otherStop.longitude - stop.longitude);
    return latDiff < 0.0005 && lngDiff < 0.0005;
  });

  // If there are nearby stops, check if this stop is more southern (lower latitude)
  if (nearbyStops.length > 0) {
    const hasStopToNorth = nearbyStops.some(
      (otherStop: any) => otherStop.latitude > stop.latitude
    );
    return hasStopToNorth; // Label below if this stop is more south
  }

  return false; // Default to label above
};
