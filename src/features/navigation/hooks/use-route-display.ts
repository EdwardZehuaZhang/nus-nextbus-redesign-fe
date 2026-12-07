import React, { useMemo } from 'react';

import { durationToMinutes, type Route } from '@/api';
import type { InternalBusRoute } from '@/lib/route-finding';

import type { InternalRoutePolylines, LatLngCoords, LatLngPair } from '../types';
import { parseDurationSeconds } from '../utils/duration';
import { getBusRouteColor } from '../utils/route-colors';

export const useRouteDisplay = ({
  routes,
  destinationCoords,
  internalRoutePolylines,
  bestInternalRoute,
  recommendInternal,
  hasIntermediateStops,
  isLoadingRoutes,
  isLoadingInternalRoutes,
  selectedArrivalTime,
  effectiveOrigin,
  stopsKey,
}: {
  routes: Route[];
  destinationCoords: LatLngPair | null;
  internalRoutePolylines: InternalRoutePolylines | null;
  bestInternalRoute: InternalBusRoute | null;
  recommendInternal: boolean;
  hasIntermediateStops: boolean;
  isLoadingRoutes: boolean;
  isLoadingInternalRoutes: boolean;
  selectedArrivalTime: Date | null;
  effectiveOrigin: LatLngCoords | null;
  stopsKey: string;
}) => {
  const destinationMarkerCoords = React.useMemo(() => {
    if (destinationCoords) return destinationCoords;

    const routeEnd = routes[0]?.legs?.[0]?.endLocation?.latLng;
    if (
      routeEnd &&
      typeof routeEnd.latitude === 'number' &&
      typeof routeEnd.longitude === 'number' &&
      !isNaN(routeEnd.latitude) &&
      !isNaN(routeEnd.longitude)
    ) {
      return { lat: routeEnd.latitude, lng: routeEnd.longitude };
    }

    return null;
  }, [destinationCoords, routes]);

  // Memoize internal route polylines with bus route color
  const memoizedInternalRoutePolylines = useMemo(() => {
    if (!internalRoutePolylines || !bestInternalRoute) {
      return null;
    }
    // Ensure all arrays are properly defined
    return {
      walkToStop: Array.isArray(internalRoutePolylines.walkToStop) 
        ? internalRoutePolylines.walkToStop 
        : [],
      busSegment: Array.isArray(internalRoutePolylines.busSegment) 
        ? internalRoutePolylines.busSegment 
        : [],
      walkFromStop: Array.isArray(internalRoutePolylines.walkFromStop) 
        ? internalRoutePolylines.walkFromStop 
        : [],
      busRouteColor: getBusRouteColor(bestInternalRoute.routeCode),
    };
  }, [internalRoutePolylines, bestInternalRoute]);

  // showInternal determines whether to display the internal route in the UI
  const showInternal = recommendInternal && !hasIntermediateStops;

  const visibleBusStops = useMemo(() => {
    if (!showInternal || !bestInternalRoute) {
      return undefined; // Don't filter stops if not showing internal route
    }
    // Include departure stop (extract code), all intermediate stops, and arrival stop (extract code)
    // Note: departureStop and arrivalStop are BusStop objects, intermediateStops are strings
    const stops = [
      bestInternalRoute.departureStop.code, // Extract code from BusStop object
      ...bestInternalRoute.intermediateStops, // Already strings
      bestInternalRoute.arrivalStop.code, // Extract code from BusStop object
    ];
    console.log('🚌 [NAV] visibleBusStops calculated:', {
      departure: bestInternalRoute.departureStop.code,
      intermediate: bestInternalRoute.intermediateStops,
      arrival: bestInternalRoute.arrivalStop.code,
      final: stops,
    });
    return stops;
  }, [showInternal, bestInternalRoute]);

  // Memoize route steps to prevent MapView child reordering on every render
  const stableRouteSteps = useMemo(() => {
    if (isLoadingRoutes || isLoadingInternalRoutes || showInternal) return undefined;
    return routes[0]?.legs?.[0]?.steps;
  }, [isLoadingRoutes, isLoadingInternalRoutes, showInternal, routes]);

  const selectedRouteDurationSeconds = useMemo(() => {
    if (showInternal && bestInternalRoute?.totalTime) {
      return bestInternalRoute.totalTime;
    }

    const leg = routes[0]?.legs?.[0];
    const seconds = parseDurationSeconds(leg?.duration) || parseDurationSeconds(leg?.staticDuration);
    if (seconds > 0) return seconds;
    if (leg?.duration) return Math.ceil(durationToMinutes(leg.duration) * 60);
    return 0;
  }, [showInternal, bestInternalRoute, routes]);

  const computedLeaveTime = useMemo(() => {
    if (!selectedArrivalTime || selectedRouteDurationSeconds <= 0) return null;
    return new Date(selectedArrivalTime.getTime() - selectedRouteDurationSeconds * 1000);
  }, [selectedArrivalTime, selectedRouteDurationSeconds]);

  const routeSignature = useMemo(() => {
    if (!effectiveOrigin || !destinationCoords) return null;
    return JSON.stringify({
      type: showInternal ? 'internal' : 'google',
      origin: { lat: effectiveOrigin.latitude, lng: effectiveOrigin.longitude },
      destination: { lat: destinationCoords.lat, lng: destinationCoords.lng },
      durationSeconds: selectedRouteDurationSeconds,
      stopsKey,
    });
  }, [effectiveOrigin, destinationCoords, showInternal, selectedRouteDurationSeconds, stopsKey]);

  return {
    destinationMarkerCoords,
    memoizedInternalRoutePolylines,
    showInternal,
    visibleBusStops,
    stableRouteSteps,
    selectedRouteDurationSeconds,
    computedLeaveTime,
    routeSignature,
  };
};
