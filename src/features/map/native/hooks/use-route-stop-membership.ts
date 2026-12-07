import { useEffect, useRef } from 'react';

import type { useBusStops } from '@/api/bus';
import routeCheckpointsData from '@/data/route-checkpoints.json';

/**
 * Precomputes route -> stop membership map (near checkpoint) on first load
 */
export function useRouteStopMembership({
  busStopsData,
  routeColors,
}: {
  busStopsData: ReturnType<typeof useBusStops>['data'];
  routeColors: Record<string, string>;
}) {
  // Precompute route -> stop membership map (near checkpoint) on first load
  const routeStopMembershipRef = useRef<Map<string, Set<string>>>(new Map());
  useEffect(() => {
    const allStops = busStopsData?.BusStopsResult?.busstops;
    if (!allStops) {
      return;
    }
    
    
    const LAT_THRESHOLD = 0.0005;
    const LNG_THRESHOLD = 0.0005;
    Object.keys(routeColors).forEach((routeCode) => {
      if (routeStopMembershipRef.current.has(routeCode)) return;

      const checkpoints =
        (routeCheckpointsData as Record<string, any>)[routeCode] || [];
      const set = new Set<string>();
      allStops.forEach((stop: any) => {
        const match = checkpoints.some(
          (pt: any) =>
            Math.abs(pt.latitude - stop.latitude) < LAT_THRESHOLD &&
            Math.abs(pt.longitude - stop.longitude) < LNG_THRESHOLD
        );
        if (match) set.add(stop.name);
      });
      routeStopMembershipRef.current.set(routeCode, set);
    });
  }, [busStopsData, routeColors]);

  return routeStopMembershipRef;
}
