import React, { useEffect } from 'react';

import { getBusStationByName } from '@/lib/bus-stations';
import type { LocationCoords } from '@/lib/hooks/use-location';

import type { LatLngCoords, SearchParam, SetState } from '../types';

export const useNavigationEndpoints = ({
  destination,
  customOrigin,
  customOriginLat,
  customOriginLng,
  userLat,
  userLng,
  userLocation,
}: {
  destination: SearchParam;
  customOrigin: SearchParam;
  customOriginLat: SearchParam;
  customOriginLng: SearchParam;
  userLat: SearchParam;
  userLng: SearchParam;
  userLocation: LatLngCoords | null;
}) => {
  // Get destination from URL parameter or default to "COM3"
  const currentDestination =
    typeof destination === 'string' ? destination : 'COM3';

  // Determine the origin display name and coordinates
  const originName = typeof customOrigin === 'string' ? customOrigin : 'Your location';
  const hasCustomOrigin = typeof customOrigin === 'string' && customOrigin !== '';
  // Parse custom origin coordinates if available (highest priority)
  const customOriginCoords = React.useMemo(() => {
    if (typeof customOriginLat === 'string' && typeof customOriginLng === 'string') {
      const lat = parseFloat(customOriginLat);
      const lng = parseFloat(customOriginLng);
      if (!isNaN(lat) && !isNaN(lng)) {
        return { latitude: lat, longitude: lng };
      }
    }
    return null;
  }, [customOriginLat, customOriginLng]);

  // Try to look up customOrigin as a bus station name (only if no explicit coords provided)
  const customOriginFromBusStation = React.useMemo(() => {
    if (typeof customOrigin === 'string' && customOrigin !== '' && !customOriginCoords) {
      const busStation = getBusStationByName(customOrigin);
      if (busStation?.coordinates) {
        return {
          latitude: busStation.coordinates.latitude,
          longitude: busStation.coordinates.longitude
        };
      }
      console.warn('[WARNING] customOrigin not found in bus stations:', customOrigin);
    }
    return null;
  }, [customOrigin, customOriginCoords]);

  // Parse URL user location parameters (lowest priority for origin)
  const urlUserLocation = React.useMemo(() => {
    if (typeof userLat === 'string' && typeof userLng === 'string') {
      const lat = parseFloat(userLat);
      const lng = parseFloat(userLng);
      if (!isNaN(lat) && !isNaN(lng)) {
        return { latitude: lat, longitude: lng };
      }
    }
    return null;
  }, [userLat, userLng]);

  // Memoize the effective origin - only recalculate when explicitly selecting a location
  // NOT when GPS updates, to prevent infinite re-renders and cascading API calls
  const effectiveOrigin = React.useMemo(() => {
    // If user explicitly selected a custom origin, use it (highest priority)
    if (customOriginCoords) {
      console.log('[ORIGIN] Using custom origin explicit coords:', customOriginCoords);
      return customOriginCoords;
    }
    if (customOriginFromBusStation) {
      console.log('[ORIGIN] Using custom origin from bus station:', customOriginFromBusStation);
      return customOriginFromBusStation;
    }

    // For "Your location", only use userLocation state which is controlled
    // This prevents infinite loops from constant GPS updates (globalUserLocation)
    if (userLocation) {
      console.log('[ORIGIN] Using user location (state):', userLocation);
      return userLocation;
    }

    // Fall back to URL location only if state location is unavailable
    if (urlUserLocation) {
      return urlUserLocation;
    }

    console.warn('[WARNING] No valid location available!');
    return null;
  }, [customOriginCoords, customOriginFromBusStation, userLocation, urlUserLocation]);

  return { currentDestination, originName, hasCustomOrigin, effectiveOrigin };
};

export const useInitUserLocation = ({
  globalUserLocation,
  userLocation,
  hasCustomOrigin,
  setUserLocation,
}: {
  globalUserLocation: LocationCoords | null;
  userLocation: LatLngCoords | null;
  hasCustomOrigin: boolean;
  setUserLocation: SetState<LatLngCoords | null>;
}) => {
  // Initialize userLocation from GPS on component mount ONLY
  // This prevents infinite loops from constant GPS updates
  useEffect(() => {
    if (globalUserLocation && !userLocation && !hasCustomOrigin) {
      setUserLocation({
        latitude: globalUserLocation.latitude,
        longitude: globalUserLocation.longitude,
      });
    }
  }, []); // Empty dependency array - only run once on mount
};
