import React from 'react';

import { type RouteCode, useServiceDescriptions } from '@/api/bus';

export const useRouteColor = (effectiveActiveRoute: RouteCode | null) => {
  // Fetch service descriptions to get actual route colors from API
  const { data: serviceDescriptions } = useServiceDescriptions();

  // Get route color from API or use fallback
  const routeColor = React.useMemo(() => {
    // Use effectiveActiveRoute (single source of truth)
    if (!effectiveActiveRoute) return '#274F9C';

    // Try to get color from API
    const serviceDesc =
      serviceDescriptions?.ServiceDescriptionResult?.ServiceDescription?.find(
        (s) => s.Route === effectiveActiveRoute
      );

    if (serviceDesc?.Color) {
      // API returns hex without #, so add it
      return `#${serviceDesc.Color}`;
    }

    // Fallback colors (must match getRouteColor in utils.ts)
    const fallbackColors: Record<string, string> = {
      A1: '#FF0000', // Red
      A2: '#E3CE0B', // Yellow
      D1: '#C77DE2', // Light Purple
      D2: '#6F1B6F', // Dark Purple
      L: '#BFBFBF', // Gray
      E: '#00B050', // Green
      K: '#345A9B', // Blue
    };

    return fallbackColors[effectiveActiveRoute] || '#274F9C';
  }, [effectiveActiveRoute, serviceDescriptions]);

  return routeColor;
};
