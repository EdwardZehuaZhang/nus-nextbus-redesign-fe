import React, { useRef } from 'react';

import { type RouteCode } from '@/api/bus';

export const useActiveRouteSync = ({
  activeRoute,
  mapFilters,
  setMapFilters,
  selectedFilterRoute,
  onActiveRouteChange,
}: {
  activeRoute: RouteCode | null;
  mapFilters: Record<string, boolean>;
  setMapFilters: (filters: Record<string, boolean>) => void;
  selectedFilterRoute: RouteCode | null;
  onActiveRouteChange?: (route: RouteCode | null) => void;
}) => {
  const previousActiveRouteRef = useRef<RouteCode | null>(null);
  const isSyncingFromActiveRouteRef = useRef(false); // Track if we're syncing from activeRoute to prevent loops
  const savedFilterStateRef = useRef<Record<string, boolean> | null>(null); // Save filter state before route selection

  // Sync filter panel when activeRoute changes from "nearest stops"
  React.useEffect(() => {
    const previousActiveRoute = previousActiveRouteRef.current;

    if (activeRoute && activeRoute !== previousActiveRoute) {
      // When a route is selected from "nearest stops" (new selection)
      // Save the current filter state before making changes
      if (!savedFilterStateRef.current) {
        savedFilterStateRef.current = {
          important: mapFilters.important || false,
          academic: mapFilters.academic || false,
          residences: mapFilters.residences || false,
          'bus-stops': mapFilters['bus-stops'] || false,
        };
      }
      
      // Update the filter panel to match
      isSyncingFromActiveRouteRef.current = true; // Set flag to prevent loop

      const routeFilterKey = `bus-route-${activeRoute.toLowerCase()}`;
      const updatedFilters = { ...mapFilters };

      // Deselect all bus-view radio buttons first
      Object.keys(updatedFilters).forEach((key) => {
        if (key === 'bus-stops' || key.startsWith('bus-route-')) {
          updatedFilters[key] = false;
        }
      });

      // Select the active route in the filter
      updatedFilters[routeFilterKey] = true;
      
      // Also uncheck landmarks, academic, and residences when a route is selected from nearest stops
      updatedFilters['important'] = false;
      updatedFilters['academic'] = false;
      updatedFilters['residences'] = false;

      setMapFilters(updatedFilters);

      previousActiveRouteRef.current = activeRoute;

      // Reset flag after a short delay to allow state to settle
      setTimeout(() => {
        isSyncingFromActiveRouteRef.current = false;
      }, 100);
    } else if (!activeRoute && previousActiveRoute) {
      // When activeRoute becomes null (deselected from "nearest stops")
      // Restore the saved filter state
      isSyncingFromActiveRouteRef.current = true; // Set flag to prevent loop

      const updatedFilters = { ...mapFilters };

      // Deselect all bus routes
      Object.keys(updatedFilters).forEach((key) => {
        if (key.startsWith('bus-route-')) {
          updatedFilters[key] = false;
        }
      });

      // Restore the previously saved state, or default to Bus Stops and Landmarks
      if (savedFilterStateRef.current) {
        updatedFilters['bus-stops'] = savedFilterStateRef.current['bus-stops'];
        updatedFilters['important'] = savedFilterStateRef.current['important'];
        updatedFilters['academic'] = savedFilterStateRef.current['academic'];
        updatedFilters['residences'] = savedFilterStateRef.current['residences'];
        
        // Clear the saved state
        savedFilterStateRef.current = null;
      } else {
        // Fallback to defaults if no saved state
        updatedFilters['bus-stops'] = true;
        updatedFilters['important'] = true;
      }

      setMapFilters(updatedFilters);

      previousActiveRouteRef.current = null;

      // Reset flag after a short delay
      setTimeout(() => {
        isSyncingFromActiveRouteRef.current = false;
      }, 100);
    }
  }, [activeRoute, mapFilters, setMapFilters]); // Added mapFilters and setMapFilters to dependencies

  // When filter route is selected, notify parent to clear activeRoute
  React.useEffect(() => {
    // Don't notify parent if we're syncing from activeRoute (to prevent loop)
    if (
      selectedFilterRoute &&
      activeRoute &&
      onActiveRouteChange &&
      !isSyncingFromActiveRouteRef.current
    ) {
      // Filter route is selected, so clear the activeRoute from parent
      onActiveRouteChange(null);
    }
  }, [selectedFilterRoute]); // Only depend on selectedFilterRoute
};
