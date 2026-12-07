import React from 'react';

import type { RouteCode } from '@/api/bus';

import { shouldLabelBelow } from '../utils/bus-stops';

export type BusStopLabelEntry = {
  stop: any;
  isLabelVisible: boolean | undefined;
  isLabelClickable: boolean | undefined;
  labelColor: string;
  shouldLabelBelow: boolean;
};

/**
 * Bus stop colour, label props and the pre-rendered label image cache
 */
export function useBusStopLabels({
  allBusStops,
  deferredActiveRoute,
  shouldShowBusStops,
  activeBusRouteCodes,
  routeStopMembershipRef,
  selectedBusStopId,
  isStopVisibleForActiveRoutes,
  currentZoom,
  visibleBusStops,
  visibleBusStopsColor,
  visibleBusStopsSet,
  routeColors,
  shouldShowStop,
}: {
  allBusStops: any[];
  deferredActiveRoute: RouteCode | null;
  shouldShowBusStops: boolean | undefined;
  activeBusRouteCodes: string[];
  routeStopMembershipRef: React.RefObject<Map<string, Set<string>>>;
  selectedBusStopId: string | null;
  isStopVisibleForActiveRoutes: (stop: any) => boolean;
  currentZoom: number;
  visibleBusStops: string[] | undefined;
  visibleBusStopsColor: string | undefined;
  visibleBusStopsSet: Set<string>;
  routeColors: Record<string, string>;
  shouldShowStop: (stopName: string) => boolean;
}) {
  const getBusStopColor = React.useCallback(
    ({
      stopName,
      stopKey,
      stopId,
      visibleByRoute,
    }: {
      stopName: string;
      stopKey: string;
      stopId: string;
      visibleByRoute: boolean;
    }) => {
      let color = '#274F9C';
      const isVisibleStop = visibleBusStopsSet.has(stopName);

      if (visibleBusStopsColor && isVisibleStop) {
        color = visibleBusStopsColor;
      }

      const isRouteStop = deferredActiveRoute
        ? routeStopMembershipRef.current.get(deferredActiveRoute)?.has(stopKey)
        : false;

      if (!visibleBusStopsColor && deferredActiveRoute && isRouteStop) {
        color = routeColors[deferredActiveRoute] || color;
      } else if (!visibleBusStopsColor && visibleByRoute) {
        const matchCode = activeBusRouteCodes.find((code) =>
          routeStopMembershipRef.current.get(code)?.has(stopKey)
        );
        if (matchCode) {
          color = routeColors[matchCode] || color;
        }
      }

      if (selectedBusStopId && selectedBusStopId !== stopId) {
        color = '#D1D5DB';
      }

      return color;
    },
    [
      visibleBusStopsSet,
      visibleBusStopsColor,
      deferredActiveRoute,
      routeColors,
      activeBusRouteCodes,
      selectedBusStopId,
    ]
  );

  // PERFORMANCE: Memoize label properties to only recalculate on zoom/filter changes, not on every active bus update
  const busStopLabelProps = React.useMemo(() => {
    const allStops = allBusStops;
    return allBusStops.map((stop: any) => {
      const stopName = stop.ShortName || stop.caption || stop.name;
      const labelBelow = shouldLabelBelow(stop, allStops);
      const stopId = stop.name || stopName;
      const stopKey = stop.name || stop.ShortName || stop.caption;

      // Determine if label should be visible based on zoom and filters
      const visibleByRoute = isStopVisibleForActiveRoutes(stop);
      const isLabelVisible =
        shouldShowBusStops && shouldShowStop(stopName) && visibleByRoute;
      const isLabelClickable = isLabelVisible;
      const labelColor = getBusStopColor({
        stopName,
        stopKey,
        stopId,
        visibleByRoute,
      });

      return {
        stop,
        isLabelVisible,
        isLabelClickable,
        labelColor,
        shouldLabelBelow: labelBelow,
      };
    });
  }, [
    allBusStops,
    deferredActiveRoute,
    shouldShowBusStops,
    activeBusRouteCodes,
    routeStopMembershipRef,
    selectedBusStopId,
    isStopVisibleForActiveRoutes,
    currentZoom,
    visibleBusStops,
    visibleBusStopsColor,
    visibleBusStopsSet,
    routeColors,
    shouldShowStop,
    getBusStopColor,
  ]);

  // Store pre-rendered label image URIs (keyed by stop name + color + zoom bucket)
  const [labelImages, setLabelImages] = React.useState<Record<string, string>>({});
  const handleLabelImageReady = React.useCallback((id: string, uri: string) => {
    setLabelImages(prev => ({ ...prev, [id]: uri }));
  }, []);

  return { getBusStopColor, busStopLabelProps, labelImages, handleLabelImageReady };
}
