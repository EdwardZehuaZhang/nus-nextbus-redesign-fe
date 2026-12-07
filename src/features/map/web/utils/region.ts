export const isValidInitialRegion = (region: {
  latitude: number;
  longitude: number;
}): boolean => {
  return (
    typeof region.latitude === 'number' &&
    typeof region.longitude === 'number' &&
    !isNaN(region.latitude) &&
    !isNaN(region.longitude) &&
    region.latitude >= 1.1 &&
    region.latitude <= 1.5 &&
    region.longitude >= 103.6 &&
    region.longitude <= 104.1
  );
};
