import { useEffect } from 'react';

import { getTransitRoute, getWalkingRoute, type Route, type Waypoint } from '@/api';

import type { LatLngCoords, LatLngPair, RouteIssue, SetState } from '../types';
import { isLikelyOfflineError } from '../utils/route-issues';

export const useRouteFetching = ({
  shouldFetchData,
  currentDestination,
  effectiveOrigin,
  selectedArrivalTime,
  getDestinationCoordinates,
  setRoutes,
  setRouteError,
  setIsLoadingRoutes,
  setDestinationCoords,
}: {
  shouldFetchData: boolean;
  currentDestination: string;
  effectiveOrigin: LatLngCoords | null;
  selectedArrivalTime: Date | null;
  getDestinationCoordinates: (dest: string) => LatLngPair | null;
  setRoutes: SetState<Route[]>;
  setRouteError: SetState<RouteIssue | null>;
  setIsLoadingRoutes: SetState<boolean>;
  setDestinationCoords: SetState<LatLngPair | null>;
}) => {
  // Fetch routes when destination changes
  // OPTIMIZATION: Set loading state immediately so page renders with spinner
  // Don't wait for async API calls - let them happen in background
  useEffect(() => {
    // Skip fetching until page has fully rendered
    if (!shouldFetchData) {
      return;
    }

    const destCoords = getDestinationCoordinates(currentDestination);
    if (!destCoords) {
      setRouteError({
        code: 'GENERIC',
        details: `Destination coordinates not found for: "${currentDestination}"`,
      });
      setIsLoadingRoutes(false);
      return;
    }

    setDestinationCoords(destCoords); // Store destination coords for map marker

    // If we don't have an origin yet, wait
    if (!effectiveOrigin) {
      setRouteError({ code: 'NO_ORIGIN' });
      setIsLoadingRoutes(false);
      return;
    }

    // PRIORITY: Set loading state immediately so page shows spinner right away
    // This must be synchronous to ensure the UI updates before async calls
    setIsLoadingRoutes(true);
    setRouteError(null);

    // Track whether this effect has been cleaned up to avoid setState on unmounted component
    let cancelled = false;

    // Async fetching happens in background without blocking page render
    const fetchRoutes = async () => {
      try {
        const origin: Waypoint = {
          location: {
            latLng: effectiveOrigin,
          },
        };

        const dest: Waypoint = {
          location: {
            latLng: {
              latitude: destCoords.lat,
              longitude: destCoords.lng,
            },
          },
        };

        // Call Google Routes API (Transit first, then fallback to Walking)
        let result = await getTransitRoute(origin, dest,
          selectedArrivalTime ? { arrivalTime: selectedArrivalTime.toISOString() } : undefined
        );

        if (cancelled) return;

        if (!result || !result.routes || result.routes.length === 0) {
          // Fallback to walking if no transit routes are available (common for intra-campus)
          try {
            const walkResult = await getWalkingRoute(origin, dest);
            if (cancelled) return;
            if (walkResult && walkResult.routes && walkResult.routes.length > 0) {
              result = walkResult;
            }
          } catch {}
        }

        if (cancelled) return;

        if (result && result.routes && result.routes.length > 0) {
          setRoutes(result.routes);
          setRouteError(null);
        } else {
          setRouteError({ code: 'NO_ROUTE' });
        }
      } catch (error) {
        if (cancelled) return;
        const transitError = error;
        // If transit call failed, attempt a walking fallback once
        try {
          const origin: Waypoint = { location: { latLng: effectiveOrigin } };
          const dest: Waypoint = { location: { latLng: { latitude: destCoords.lat, longitude: destCoords.lng } } };
          const walkResult = await getWalkingRoute(origin, dest);
          if (cancelled) return;
          if (walkResult && walkResult.routes && walkResult.routes.length > 0) {
            setRoutes(walkResult.routes);
            setRouteError(null);
          } else if (isLikelyOfflineError(transitError)) {
            setRouteError({
              code: 'OFFLINE',
              details: transitError instanceof Error ? transitError.message : undefined,
            });
          } else {
            setRouteError({ code: 'NO_ROUTE' });
          }
        } catch (fallbackErr) {
          if (cancelled) return;
          const offline = isLikelyOfflineError(transitError) || isLikelyOfflineError(fallbackErr);
          if (offline) {
            setRouteError({
              code: 'OFFLINE',
              details:
                fallbackErr instanceof Error
                  ? fallbackErr.message
                  : transitError instanceof Error
                    ? transitError.message
                    : undefined,
            });
          } else {
            setRouteError({
              code: 'GENERIC',
              details:
                fallbackErr instanceof Error
                  ? fallbackErr.message
                  : 'Failed to fetch routes',
            });
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoadingRoutes(false);
        }
      }
    };

    // Start async fetch but don't wait for it
    fetchRoutes();

    return () => {
      cancelled = true;
    };
  }, [currentDestination, effectiveOrigin, shouldFetchData, selectedArrivalTime]);
};
