import React, { useState } from 'react';

export const useMapFilters = (
  externalMapFilters: Record<string, boolean> | undefined,
  onMapFiltersChange: ((filters: Record<string, boolean>) => void) | undefined
) => {
  // Map filter state - use external state if provided, otherwise use internal state with localStorage persistence
  const [internalMapFilters, setInternalMapFilters] = useState<
    Record<string, boolean>
  >(() => {
    const defaultFilters = {
      important: true,
      'bus-stops': true,
      academic: false, // Always default to false
      residences: false,
      sports: false,
      'bus-route-a1': false,
      'bus-route-a2': false,
      'bus-route-d1': false,
      'bus-route-d2': false,
      'bus-route-e': false,
      'bus-route-k': false,
      'bus-route-l': false,
    };

    try {
      const saved = localStorage.getItem('nus-nextbus-map-filters');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Always override academic to be false on initial load
        return { ...parsed, academic: false };
      }
    } catch (error) {
      console.error('Error loading map filters:', error);
    }
    return defaultFilters;
  });

  // Use external filters if provided, otherwise use internal state
  const mapFilters = externalMapFilters || internalMapFilters;
  const setMapFilters = React.useCallback(
    (filters: Record<string, boolean>) => {
      if (onMapFiltersChange) {
        onMapFiltersChange(filters);
      } else {
        setInternalMapFilters(filters);
        try {
          localStorage.setItem(
            'nus-nextbus-map-filters',
            JSON.stringify(filters)
          );
        } catch (error) {
          console.error('Error saving map filters:', error);
        }
      }
    },
    [onMapFiltersChange]
  );

  return { mapFilters, setMapFilters };
};
