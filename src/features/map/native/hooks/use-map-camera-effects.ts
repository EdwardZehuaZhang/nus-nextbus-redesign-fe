import React, { useEffect } from 'react';
import MapView from 'react-native-maps';

import type { LatLng } from '@/api/google-maps';

import type { InteractiveMapProps } from '../types';
import { calculateCameraFromCoordinates } from '../utils/camera';

/**
 * Zoom logging, direct route animation and gesture timeout cleanup
 */
export function useMapCameraEffects({
  currentZoom,
  effectiveZoomLevel,
  isGestureActiveRef,
  gestureTimeoutRef,
  mapRef,
  internalRoutePolylines,
  routePolyline,
  origin,
  destination,
  routeCoordinates,
}: {
  currentZoom: number;
  effectiveZoomLevel: number;
  isGestureActiveRef: React.RefObject<boolean>;
  gestureTimeoutRef: React.RefObject<ReturnType<typeof setTimeout> | null>;
  mapRef: React.RefObject<MapView | null>;
  internalRoutePolylines: InteractiveMapProps['internalRoutePolylines'];
  routePolyline: InteractiveMapProps['routePolyline'];
  origin: LatLng | undefined;
  destination: LatLng | undefined;
  routeCoordinates: { latitude: number; longitude: number }[];
}) {
  // Log zoom level changes for debugging (use currentZoom for clustering, not effectiveZoomLevel)
  useEffect(() => {
    let stopVisibilityMode = '';
    if (currentZoom <= 13) {
      stopVisibilityMode = 'HIDE ALL STOPS';
    } else if (currentZoom === 14) {
      stopVisibilityMode = 'Show only 4 key stops';
    } else if (currentZoom >= 15 && currentZoom <= 16) {
      stopVisibilityMode = 'Show priority stops';
    } else if (currentZoom >= 17) {
      stopVisibilityMode = 'Show all stops';
    } else {
      stopVisibilityMode = 'HIDE ALL STOPS';
    }
    console.log(`[MapZoomLevel] Zoom ${currentZoom}: ${stopVisibilityMode}`);
    
    // Log when using deferred zoom for visual rendering
    if (effectiveZoomLevel !== currentZoom && isGestureActiveRef.current) {
      console.log(`[ZoomGesture] Active: currentZoom=${currentZoom}, effectiveZoomLevel=${effectiveZoomLevel} (deferred)`);
    }
  }, [currentZoom, effectiveZoomLevel]);

  // DIRECT ROUTE ANIMATION - High Priority
  // This effect immediately animates to route when internalRoutePolylines arrives,
  // bypassing the complexity of coordinate fitting which fails on Android.
  useEffect(() => {
    if (!mapRef.current) return;

    let coords: { latitude: number; longitude: number }[] = [];

    if (internalRoutePolylines) {
      const allRouteCoords = [
        ...(internalRoutePolylines.walkToStop || []),
        ...(internalRoutePolylines.busSegment || []),
        ...(internalRoutePolylines.walkFromStop || []),
      ];

      coords = allRouteCoords.map((c: any) => ({
        latitude: typeof c.lat === 'number' ? c.lat : c.latitude,
        longitude: typeof c.lng === 'number' ? c.lng : c.longitude,
      }));
    } else if (routeCoordinates.length > 0) {
      coords = [...routeCoordinates];
    }

    if (coords.length === 0) return;

    // Add origin and destination if available
    if (origin) coords.unshift({ latitude: origin.lat, longitude: origin.lng });
    if (destination) coords.push({ latitude: destination.lat, longitude: destination.lng });

    // Calculate camera
    const camera = calculateCameraFromCoordinates(coords);
    if (!camera) return;

    // IMMEDIATELY animate to the calculated camera
    mapRef.current.animateCamera(camera, { duration: 250 });
  }, [internalRoutePolylines, routePolyline, origin, destination]);
  
  // Cleanup gesture timeout on unmount
  React.useEffect(() => {
    return () => {
      if (gestureTimeoutRef.current) {
        clearTimeout(gestureTimeoutRef.current);
      }
    };
  }, []);
}
