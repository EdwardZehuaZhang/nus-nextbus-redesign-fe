import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import MapView from 'react-native-maps';

import type { LatLng } from '@/api/google-maps';
import type { Coordinate } from '@/lib/map-boundaries';

import type { InteractiveMapProps } from '../types';
import { calculateCameraFromCoordinates } from '../utils/camera';

/**
 * Fits the map to origin/destination and to the route once its data loads
 */
export function useRouteFit({
  mapRef,
  mapReady,
  origin,
  destination,
  waypoints,
  routePolyline,
  internalRoutePolylines,
  routeCoordinates,
}: {
  mapRef: React.RefObject<MapView | null>;
  mapReady: boolean;
  origin: LatLng | undefined;
  destination: LatLng | undefined;
  waypoints: LatLng[];
  routePolyline: InteractiveMapProps['routePolyline'];
  internalRoutePolylines: InteractiveMapProps['internalRoutePolylines'];
  routeCoordinates: { latitude: number; longitude: number }[];
}) {
  const hasFitToCoordinates = useRef(false); // Guard to prevent repeated fitToCoordinates calls

  // Fit map to show route bounds when origin/destination are available AND when route data loads.
  // IMPORTANT: fitToCoordinates() on Android can fail silently. We use animateCamera with explicit
  // zoom calculated from the full route bounds for better reliability.
  const hasFitToRoute = useRef(false);
  const latestHasRouteDataRef = useRef(false);

  useEffect(() => {
    latestHasRouteDataRef.current = !!routePolyline || !!internalRoutePolylines;
  }, [routePolyline, internalRoutePolylines]);

  useEffect(() => {
    const hasRouteData = !!routePolyline || !!internalRoutePolylines;
    if (!mapReady || !mapRef.current) return;
    if (!origin && !destination && waypoints.length === 0) return;

    // Skip if we've already fit for the current state
    if (hasFitToCoordinates.current && !hasRouteData) return;
    if (hasFitToRoute.current && hasRouteData) return;

    // Build initial coordinate array
    let coordinates = [
      origin && { latitude: origin.lat, longitude: origin.lng },
      destination && {
        latitude: destination.lat,
        longitude: destination.lng,
      },
      ...waypoints.map((wp) => ({ latitude: wp.lat, longitude: wp.lng })),
    ].filter(Boolean) as Coordinate[];

    // If route data is available, add ACTUAL route coordinates for accurate bounds
    if (hasRouteData && internalRoutePolylines) {
      const routeCoords = [
        ...(internalRoutePolylines.walkToStop || []),
        ...(internalRoutePolylines.busSegment || []),
        ...(internalRoutePolylines.walkFromStop || []),
      ];

      if (routeCoords.length > 0) {
        const formattedRouteCoords = routeCoords.map((coord: any) => ({
          latitude: typeof coord.lat === 'number' ? coord.lat : coord.latitude,
          longitude: typeof coord.lng === 'number' ? coord.lng : coord.longitude,
        }));
        coordinates = [...coordinates, ...formattedRouteCoords];
      }
    } else if (hasRouteData && routeCoordinates.length > 0) {
      coordinates = [...coordinates, ...routeCoordinates];
    }

    if (coordinates.length === 0) return;

    if (hasRouteData) {
      hasFitToRoute.current = true;
    } else {
      hasFitToCoordinates.current = true;
    }

    // ALWAYS use animateCamera for Android routes
    if (hasRouteData && coordinates.length > 2) {
      const delay = Platform.OS === 'android' ? 400 : 100;
      setTimeout(() => {
        if (!mapRef.current) return;
        const camera = calculateCameraFromCoordinates(coordinates);
        if (!camera) return;
        console.log(`[RouteFit] animateCamera source=${internalRoutePolylines ? 'internal' : 'google'} zoom=${camera.zoom}`);
        mapRef.current.animateCamera(camera, { duration: 300 });
      }, delay);
    } else {
      // For initial fit without route, use fitToCoordinates
      const delay = Platform.OS === 'android' ? 400 : 100;
      setTimeout(() => {
        if (!mapRef.current) return;
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: { top: 320, right: 260, bottom: 560, left: 260 },
          animated: true,
        });
      }, delay);
    }
  }, [mapReady, origin, destination, waypoints, routePolyline, internalRoutePolylines]);

  return { hasFitToRoute, latestHasRouteDataRef };
}
