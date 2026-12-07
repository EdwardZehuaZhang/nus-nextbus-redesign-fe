import React from 'react';
import type { Region } from 'react-native-maps';

import type { RouteCode, useBusStops } from '@/api/bus';

import { BOUNDS_PADDING } from '../constants';

/**
 * Bus stop list, route visibility check and viewport-windowed clustering input
 */
export function useBusStopMarkers({
  busStopsData,
  deferredActiveRoute,
  routeStopMembershipRef,
  activeBusRouteCodes,
  shouldShowStop,
  currentRegion,
  currentZoom,
  visibleBusStops,
}: {
  busStopsData: ReturnType<typeof useBusStops>['data'];
  deferredActiveRoute: RouteCode | null;
  routeStopMembershipRef: React.RefObject<Map<string, Set<string>>>;
  activeBusRouteCodes: string[];
  shouldShowStop: (stopName: string) => boolean;
  currentRegion: Region;
  currentZoom: number;
  visibleBusStops: string[] | undefined;
}) {
  const isStopVisibleForActiveRoutes = React.useCallback(
    (stop: any): boolean => {
      // If deferredActiveRoute is set, only show stops on that route
      if (deferredActiveRoute) {
        const membership = routeStopMembershipRef.current.get(deferredActiveRoute);
        const isVisible = membership?.has(stop.name) || false;
        if (stop.name === 'Central Library' || stop.name === 'KE7') {
          console.log(`🗺️ [VISIBLE] ${stop.name}: ${isVisible} (${deferredActiveRoute} members: ${membership?.size || 0})`);
        }
        return isVisible;
      }
      // Otherwise use filter-based codes
      if (activeBusRouteCodes.length === 0) return true;
      return activeBusRouteCodes.some((code) =>
        routeStopMembershipRef.current.get(code)?.has(stop.name)
      );
    },
    [deferredActiveRoute, activeBusRouteCodes]
  );

  // Always render ALL bus stops; control visibility via opacity to keep children count/order stable
  const allBusStops: any[] = React.useMemo(() => {
    return busStopsData?.BusStopsResult?.busstops || [];
  }, [busStopsData]);

  
  // Viewport windowing: only cluster markers within visible bounds + padding
  // This reduces Supercluster from processing entire dataset to only visible region
  const clusteredInputMarkers = React.useMemo(() => {
    if (!allBusStops || allBusStops.length === 0) return [] as { id: string; name: string; latitude: number; longitude: number }[];
    
    // PERFORMANCE OPTIMIZATION 1: Viewport windowing
    // Filter to bounds BEFORE filtering by visibility (reduces array from ~100 to ~30 stops early)
    const lat = currentRegion.latitude;
    const lng = currentRegion.longitude;
    const latDelta = currentRegion.latitudeDelta;
    const lngDelta = currentRegion.longitudeDelta;

    const boundsWithPadding = {
      minLat: lat - (latDelta / 2 + BOUNDS_PADDING),
      maxLat: lat + (latDelta / 2 + BOUNDS_PADDING),
      minLng: lng - (lngDelta / 2 + BOUNDS_PADDING),
      maxLng: lng + (lngDelta / 2 + BOUNDS_PADDING),
    };

    // PERFORMANCE OPTIMIZATION 2: Multi-stage filtering
    // Stage 1: Viewport bounds (cheapest check, filters ~60-70%)
    // Stage 2: Route membership (medium cost)
    // Stage 3: Zoom-level visibility (medium cost)
    return allBusStops
      .filter((stop: any) => {
        // Viewport windowing: skip stops outside map bounds
        if (
          stop.latitude < boundsWithPadding.minLat ||
          stop.latitude > boundsWithPadding.maxLat ||
          stop.longitude < boundsWithPadding.minLng ||
          stop.longitude > boundsWithPadding.maxLng
        ) {
          return false;
        }
        return isStopVisibleForActiveRoutes(stop) && shouldShowStop(stop.name);
      })
      .map((stop: any) => ({
        id: stop.name,
        name: stop.name,
        latitude: stop.latitude,
        longitude: stop.longitude,
      }));
  }, [allBusStops, isStopVisibleForActiveRoutes, currentZoom, visibleBusStops, currentRegion]);

  return { isStopVisibleForActiveRoutes, allBusStops, clusteredInputMarkers };
}
