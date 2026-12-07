import React from 'react';

import { logRoute } from '../utils/log-route';
import type { buildAllRoutesPrecomputed } from '../utils/route-precompute';
import { BusRoutePolyline } from './bus-route-polyline';

export function BusRoutePolylines({
  allRoutesPrecomputed,
  effectiveActiveRoute,
  activeBusRouteCodes,
}: {
  allRoutesPrecomputed: ReturnType<typeof buildAllRoutesPrecomputed>;
  effectiveActiveRoute: string | null;
  activeBusRouteCodes: string[];
}) {
  return (
    <>
      {/* Bus Route Polylines - normal visibility using filters/active route */}
      {/* OPTIMIZATION: Memoized component + pre-computed strokeColors + simplified coordinates */}
      {allRoutesPrecomputed.map(({ routeCode, coordinates, strokeColorArray, rgbaColor }, idx) => {
        if (coordinates.length === 0) return null;
        const isPrimaryActive = effectiveActiveRoute === routeCode;
        const isFilteredActive = activeBusRouteCodes.includes(routeCode);
        // Show only when an active route or filters are set, and this route matches
        const hasAnyRouteActive = !!effectiveActiveRoute || activeBusRouteCodes.length > 0;
        const isVisible = hasAnyRouteActive && (isPrimaryActive || isFilteredActive);

        const strokeWidth = isVisible ? (isPrimaryActive ? 3 : 2) : 0;
        const zIndex = 100 + idx;

        logRoute(`Render ${routeCode}`, {
          anyActive: hasAnyRouteActive,
          visible: isVisible,
          coordCount: coordinates.length,
          color: rgbaColor,
          strokeWidth,
        });

        // OPTIMIZATION 3: Use memoized BusRoutePolyline to prevent unnecessary re-renders
        // Only re-renders when visibility, strokeWidth, or color actually change
        return (
          <BusRoutePolyline
            key={`bus-route-${routeCode}`}
            routeCode={routeCode}
            coordinates={coordinates}
            strokeColor={rgbaColor}
            strokeColors={strokeColorArray}
            strokeWidth={strokeWidth}
            zIndex={zIndex}
          />
        );
      })}
    </>
  );
}
