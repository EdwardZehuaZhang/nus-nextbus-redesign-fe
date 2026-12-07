import polyline from '@mapbox/polyline';
import React from 'react';

import type { LatLng } from '@/api/google-maps';
import type { LocationCoords } from '@/lib/hooks/use-location';

import type { InteractiveMapProps, MapSelection } from '../types';
import { buildConnectorSegments } from '../utils/connector-segments';
import { buildTransitSegments } from '../utils/transit-segments';

/**
 * Decoded route polyline, transit segments, connector segments and the MapView key
 */
export function useRouteGeometry({
  routePolyline,
  internalRoutePolylines,
  routeSteps,
  origin,
  destination,
  userLocation,
  selectedMapItem,
  showRouteConnectors,
}: {
  routePolyline: InteractiveMapProps['routePolyline'];
  internalRoutePolylines: InteractiveMapProps['internalRoutePolylines'];
  routeSteps: InteractiveMapProps['routeSteps'];
  origin: LatLng | undefined;
  destination: LatLng | undefined;
  userLocation: LocationCoords | null;
  selectedMapItem: MapSelection | null | undefined;
  showRouteConnectors: boolean;
}) {
  const routeCoordinates = React.useMemo(() => {
    if (!routePolyline) return [];
    try {
      const decoded = polyline
        .decode(routePolyline)
        .map(([lat, lng]) => ({ latitude: lat, longitude: lng }));
      
      // Downsample if too many points to prevent OOM on map rendering
      const MAX_POLYLINE_POINTS = 500;
      if (decoded.length > MAX_POLYLINE_POINTS) {
        const step = Math.ceil(decoded.length / MAX_POLYLINE_POINTS);
        return decoded.filter((_, index) => index % step === 0);
      }
      
      return decoded;
    } catch {
      return [];
    }
  }, [routePolyline]);

  // Build segment polylines for transit routes (Google steps) or internal routes
  const transitSegments = React.useMemo(
    () => buildTransitSegments(internalRoutePolylines, routeSteps),
    [internalRoutePolylines, routeSteps]
  );

  // CRITICAL: Calculate connectorOrigin and connectorDestination BEFORE connectorSegments
  // These must be defined first since connectorSegments depends on them
  const connectorOrigin = React.useMemo<LatLng | undefined>(() => {
    if (origin) {
      return origin;
    }
    if (userLocation) {
      return { lat: userLocation.latitude, lng: userLocation.longitude };
    }
    return undefined;
  }, [origin, userLocation]);

  const connectorDestination = React.useMemo<LatLng | undefined>(() => {
    if (destination) {
      return destination;
    }
    if (!selectedMapItem) {
      return undefined;
    }
    if (selectedMapItem.type === 'place') {
      return {
        lat: selectedMapItem.place.coordinates.latitude,
        lng: selectedMapItem.place.coordinates.longitude,
      };
    }
    if (selectedMapItem.type === 'printer') {
      return selectedMapItem.printer.coordinates;
    }
    if (selectedMapItem.type === 'sports') {
      return selectedMapItem.facility.coordinates;
    }
    if (selectedMapItem.type === 'canteen') {
      return selectedMapItem.canteen.coords;
    }
    return undefined;
  }, [destination, selectedMapItem]);

  const connectorSegments = React.useMemo(
    () =>
      buildConnectorSegments({
        connectorOrigin,
        connectorDestination,
        internalRoutePolylines,
        routeSteps,
        routeCoordinates,
        showRouteConnectors,
      }),
    [connectorOrigin, connectorDestination, internalRoutePolylines, routeSteps, routeCoordinates, showRouteConnectors]
  );

  // Generate stable MapView key to force remount when route structure changes
  // This prevents iOS AIRGoogleMap crash from child count changes during render
  const mapViewKey = React.useMemo(() => {
    // If no route data exists, use stable "no-route" key
    if (!internalRoutePolylines && (!routeSteps || routeSteps.length === 0)) {
      return 'map-no-route';
    }
    
    // Generate key based on route structure (not content)
    const segmentCount = transitSegments.length;
    const routeHash = internalRoutePolylines 
      ? `internal-${segmentCount}`
      : `steps-${routeSteps?.length || 0}-${segmentCount}`;
    
    return `map-${routeHash}`;
  }, [internalRoutePolylines, routeSteps, transitSegments.length]);

  return { routeCoordinates, transitSegments, connectorSegments, mapViewKey };
}
