import React, { useRef } from 'react';

import type { RouteCode } from '@/api/bus';

import type { InteractiveMapProps } from '../types';

/**
 * Keeps the activeRoute prop and the route filters in sync (both directions)
 */
export function useRouteFilterSync({
  _activeRoute,
  mapFilters,
  _onMapFiltersChange,
  selectedFilterRoute,
  _onActiveRouteChange,
}: {
  _activeRoute: InteractiveMapProps['activeRoute'];
  mapFilters: Record<string, boolean>;
  _onMapFiltersChange: InteractiveMapProps['onMapFiltersChange'];
  selectedFilterRoute: RouteCode | null;
  _onActiveRouteChange: InteractiveMapProps['onActiveRouteChange'];
}) {
  // State tracking refs for route selection sync (prevents infinite loops)
  const previousActiveRouteRef = useRef<RouteCode | null>(null);
  const isSyncingFromActiveRouteRef = useRef(false);
  const savedFilterStateRef = useRef<Record<string, boolean> | null>(null);

  // Sync activeRoute prop changes to mapFilters (when route selected from nearest stops)
  React.useEffect(() => {
    if (isSyncingFromActiveRouteRef.current) {
      return; // Prevent infinite loop
    }

    const previousActiveRoute = previousActiveRouteRef.current;

    if (_activeRoute && _activeRoute !== previousActiveRoute) {
      // Route was selected from nearest stops - update filter panel
      const routeFilterKey = `bus-route-${_activeRoute.toLowerCase()}`;
      const updatedFilters = { ...mapFilters };

      // Deselect all bus-route filters
      Object.keys(updatedFilters).forEach((key) => {
        if (key.startsWith('bus-route-')) {
          updatedFilters[key] = false;
        }
      });

      // Select the active route
      updatedFilters[routeFilterKey] = true;
  // Auto-enable bus stops when a route is selected so they're visible
  updatedFilters['bus-stops'] = true;

      // Hide landmarks, academic, residences when route selected
      updatedFilters['important'] = false;
      updatedFilters['academic'] = false;
      updatedFilters['residences'] = false;

      isSyncingFromActiveRouteRef.current = true;
      _onMapFiltersChange?.(updatedFilters);
      setTimeout(() => {
        isSyncingFromActiveRouteRef.current = false;
      }, 100);

      previousActiveRouteRef.current = _activeRoute;
    } else if (!_activeRoute && previousActiveRoute) {
      // Route was deselected - restore saved filter state if available
      if (savedFilterStateRef.current) {
        isSyncingFromActiveRouteRef.current = true;
        _onMapFiltersChange?.(savedFilterStateRef.current);
        setTimeout(() => {
          isSyncingFromActiveRouteRef.current = false;
        }, 100);
        savedFilterStateRef.current = null;
      }
      previousActiveRouteRef.current = null;
    }
  }, [_activeRoute, mapFilters, _onMapFiltersChange]);

  // Sync filter changes back to activeRoute (when route selected from filter panel)
  React.useEffect(() => {
    if (isSyncingFromActiveRouteRef.current) {
      return; // Prevent infinite loop
    }

    if (selectedFilterRoute && selectedFilterRoute !== _activeRoute) {
      // Filter panel selection changed - notify parent
      _onActiveRouteChange?.(selectedFilterRoute);
    } else if (!selectedFilterRoute && _activeRoute) {
      // All routes deselected in filter panel
      _onActiveRouteChange?.(null);
    }
  }, [selectedFilterRoute, _activeRoute, _onActiveRouteChange]);
}
