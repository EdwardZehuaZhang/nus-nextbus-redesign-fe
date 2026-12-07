import { useEffect, useRef, useState } from 'react';

import type { RouteCode } from '@/api/bus';

/**
 * Batches route toggle updates: effectiveActiveRoute -> deferredActiveRoute (0ms timeout)
 */
export function useDeferredActiveRoute(effectiveActiveRoute: RouteCode | null) {
  // Route toggle batching: defer heavy updates when filter changes
  // This prevents cascading re-renders that can trigger AIRGoogleMap crashes
  const routeToggleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [deferredActiveRoute, setDeferredActiveRoute] = useState<RouteCode | null>(
    effectiveActiveRoute
  );

  // PERFORMANCE: Batch route toggle updates to prevent cascading re-renders
  // When user toggles route filter, defer effectiveActiveRoute -> deferredActiveRoute sync by 0ms
  // This allows React to batch multiple filter changes and prevents insertReactSubview crashes
  useEffect(() => {
    if (routeToggleTimeoutRef.current) {
      clearTimeout(routeToggleTimeoutRef.current);
    }

    // Use 0ms timeout to defer to next frame (allows React batching of multiple filter updates)
    routeToggleTimeoutRef.current = setTimeout(() => {
      setDeferredActiveRoute(effectiveActiveRoute);
    }, 0);

    return () => {
      if (routeToggleTimeoutRef.current) {
        clearTimeout(routeToggleTimeoutRef.current);
      }
    };
  }, [effectiveActiveRoute]);

  return deferredActiveRoute;
}
