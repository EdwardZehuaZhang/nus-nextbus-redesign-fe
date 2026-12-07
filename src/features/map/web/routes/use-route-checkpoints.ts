import React, { useEffect, useRef } from 'react';

import { type RouteCode, useCheckpoints } from '@/api/bus';
import routeCheckpointsData from '@/data/route-checkpoints.json';
import { BUS_ROUTE_STROKE_WEIGHT } from '@/features/map/web/constants/map-config';

/**
 * Custom hook to draw route polyline from checkpoint data
 */
export const useRouteCheckpoints = (
  mapRef: React.RefObject<google.maps.Map | null>,
  routeCode: RouteCode | null,
  routeColor: string
) => {
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  // Fetch checkpoints for the active route (only if routeCode exists)
  const { data: checkpointsData } = useCheckpoints(routeCode as RouteCode);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing polyline
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    // If no route, return
    if (!routeCode) {
      return;
    }

    // Try to get checkpoints from API first, fallback to local data
    let checkpoints =
      checkpointsData?.CheckPointResult?.CheckPoint ||
      (routeCheckpointsData as Record<string, any>)[routeCode];

    // If no checkpoints available, return
    if (!checkpoints || checkpoints.length === 0) {
      console.warn(`⚠️ No checkpoint data found for ${routeCode}`);
      return;
    }

    // Convert checkpoints to Google Maps LatLng format
    const path = checkpoints.map((point: any) => ({
      lat: point.latitude,
      lng: point.longitude,
    }));

    // Create polyline
    const polyline = new google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: routeColor,
      strokeOpacity: 0.8,
      strokeWeight: BUS_ROUTE_STROKE_WEIGHT,
      map,
    });

    polylineRef.current = polyline;

    // Cleanup
    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
      }
    };
  }, [mapRef, routeCode, checkpointsData, routeColor]);

  return polylineRef;
};
