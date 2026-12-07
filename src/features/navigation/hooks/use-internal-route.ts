import { useEffect } from 'react';

import { durationToMinutes, type Route } from '@/api';
import { useInternalRouteFinder } from '@/lib/hooks/use-internal-route-finder';

import type { LatLngCoords, LatLngPair } from '../types';

export const useInternalRoute = ({
  effectiveOrigin,
  destinationCoords,
  routes,
  shouldFetchData,
  selectedArrivalTime,
}: {
  effectiveOrigin: LatLngCoords | null;
  destinationCoords: LatLngPair | null;
  routes: Route[];
  shouldFetchData: boolean;
  selectedArrivalTime: Date | null;
}) => {
  // OPTIMIZATION: Only enable route finding AFTER page renders
  // This prevents the internal route finder from blocking the page transition
  const {
    routes: internalRoutes,
    bestRoute: bestInternalRoute,
    isLoading: isLoadingInternalRoutes,
    error: internalRouteError,
    recommendInternal,
    googleMapsTime,
  } = useInternalRouteFinder({
    origin: effectiveOrigin,
    destination: destinationCoords ? {
      latitude: destinationCoords.lat,
      longitude: destinationCoords.lng,
    } : null,
    googleMapsTimeSeconds: routes.length > 0 && routes[0].legs?.[0]?.duration 
      ? durationToMinutes(routes[0].legs[0].duration) * 60 
      : undefined,
    enabled: shouldFetchData && !!effectiveOrigin && !!destinationCoords,
    arrivalTime: selectedArrivalTime,
  });

  // Log route comparison results
  useEffect(() => {
    if (bestInternalRoute && googleMapsTime) {
      console.log('[ROUTE COMPARISON]', {
        internalRouteTime: `${Math.ceil(bestInternalRoute.totalTime / 60)} min (${bestInternalRoute.totalTime}s)`,
        googleMapsTime: `${Math.ceil(googleMapsTime / 60)} min (${googleMapsTime}s)`,
        recommendInternal,
        winner: recommendInternal ? 'Internal Bus Route' : 'Google Maps Route',
        timeDifference: `${Math.abs(bestInternalRoute.totalTime - googleMapsTime)}s`
      });
    }
  }, [bestInternalRoute, googleMapsTime, recommendInternal]);

  return {
    internalRoutes,
    bestInternalRoute,
    isLoadingInternalRoutes,
    internalRouteError,
    recommendInternal,
    googleMapsTime,
  };
};
