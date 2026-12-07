import type { Camera, Region } from 'react-native-maps';

import { MOBILE_ZOOM_OFFSET, ROUTE_CAMERA_LAT_OFFSET } from '../constants';

// Convert a Region's latitudeDelta to a Google Maps zoom level
// Formula: zoom = log2(360 / latitudeDelta)
export const regionToZoom = (latitudeDelta: number): number => {
  // Use ceil instead of round to zoom in slightly more on Android,
  // better matching the iOS default view of the NUS campus.
  return Math.ceil(Math.log2(360 / latitudeDelta));
};

// Convert a Region to a Camera object for use with initialCamera/animateCamera.
// On Android, Google Maps SDK uses explicit zoom levels natively. Using initialCamera
// with an explicit zoom bypasses the unreliable latitudeDelta-to-zoom conversion that
// causes initialRegion to show the entire world instead of the desired campus view.
export const regionToCamera = (region: Region): Camera => ({
  center: {
    latitude: region.latitude,
    longitude: region.longitude,
  },
  zoom: regionToZoom(region.latitudeDelta),
  heading: 0,
  pitch: 0,
  altitude: 1000,
});

export const calculateCameraFromCoordinates = (
  coordinates: { latitude: number; longitude: number }[]
): Camera | null => {
  if (coordinates.length === 0) return null;

  try {
    // Find bounds of all coordinates
    const lats = coordinates.map((c) => c.latitude);
    const lngs = coordinates.map((c) => c.longitude);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    // Calculate center point (apply small vertical offset for visual framing)
    const centerLat = (minLat + maxLat) / 2 + ROUTE_CAMERA_LAT_OFFSET;
    const centerLng = (minLng + maxLng) / 2;

    // Calculate latitudeDelta from bounds with padding
    // Add 20% padding on each side to ensure route has breathing room
    const latitudeDelta = (maxLat - minLat) * 1.2;
    const longitudeDelta = (maxLng - minLng) * 1.2;

    // Use the larger of the two deltas to ensure both dimensions fit
    const maxDelta = Math.max(latitudeDelta, longitudeDelta || 0.01);
    const zoomLevel = regionToZoom(Math.max(maxDelta, 0.001));

    return {
      center: {
        latitude: centerLat,
        longitude: centerLng,
      },
      zoom: Math.max(10, zoomLevel), // Ensure at least zoom 10 (safety floor)
      heading: 0,
      pitch: 0,
      altitude: 1000,
    };
  } catch {
    return null;
  }
};

export const isValidInitialRegion = (region: Region): boolean => {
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

// Calculate Google Maps zoom level from latitudeDelta
// Formula: zoom = ln(360 / latitudeDelta) / ln(2)
// This matches Google Maps zoom levels (0 = world, 21 = building)
// Add MOBILE_ZOOM_OFFSET to align with web zoom behavior
export const getZoomLevel = (latitudeDelta: number): number => {
  const zoom = Math.log2(360 / latitudeDelta);
  return Math.round(zoom) + MOBILE_ZOOM_OFFSET;
};
