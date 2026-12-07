import { useEffect, useState } from 'react';

import type { InternalBusRoute } from '@/lib/route-finding';
import { createInternalRoutePolylines } from '@/lib/route-polylines';

import type { InternalRoutePolylines } from '../types';

export const useInternalRoutePolylines = (bestInternalRoute: InternalBusRoute | null) => {
  // Internal route polylines for map display
  const [internalRoutePolylines, setInternalRoutePolylines] = useState<InternalRoutePolylines | null>(null);

  // Generate internal route polylines when bestInternalRoute changes
  useEffect(() => {
    const generatePolylines = async () => {
      if (!bestInternalRoute) {
        setInternalRoutePolylines(null);
        return;
      }

      try {
        if (__DEV__) {
          console.log('Generating polylines for internal route:', {
            routeCode: bestInternalRoute.routeCode,
            departure: bestInternalRoute.departureStop.name,
            arrival: bestInternalRoute.arrivalStop.name
          });
        }

        const polylines = await createInternalRoutePolylines(
          bestInternalRoute.routeCode,
          bestInternalRoute.departureStop.name, // e.g., 'PGP'
          bestInternalRoute.arrivalStop.name,   // e.g., 'UTOWN'
          bestInternalRoute.walkToStopRoute?.polyline?.encodedPolyline,
          bestInternalRoute.walkFromStopRoute?.polyline?.encodedPolyline
        );

        setInternalRoutePolylines(polylines);
        if (__DEV__) {
          console.log('Internal route polylines generated:', {
            walkToStopPoints: polylines.walkToStop.length,
            busSegmentPoints: polylines.busSegment.length,
            walkFromStopPoints: polylines.walkFromStop.length
          });
        }
      } catch (error) {
        if (__DEV__) console.error('Error generating internal route polylines:', error);
        setInternalRoutePolylines(null);
      }
    };

    // OPTIMIZATION: Schedule polyline generation to run in idle time
    // instead of synchronously blocking page render
    const schedulePolylineGeneration = () => {
      if (typeof requestIdleCallback !== 'undefined') {
        const idleCallbackId = requestIdleCallback(() => generatePolylines(), {
          timeout: 3000, // Force execution after 3 seconds
        });
        return () => cancelIdleCallback(idleCallbackId);
      } else {
        // Fallback to setTimeout for browsers without requestIdleCallback
        const timeoutId = setTimeout(() => generatePolylines(), 0);
        return () => clearTimeout(timeoutId);
      }
    };

    return schedulePolylineGeneration();
  }, [bestInternalRoute]);

  return internalRoutePolylines;
};
