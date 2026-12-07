import type { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';

import { getBusStationByName } from '@/lib/bus-stations';

import { MAX_INTERMEDIATE_STOPS } from '../constants';
import type { LocationItem, SearchParam } from '../types';

export const useLocations = ({
  stops,
  originName,
  currentDestination,
  isNavigationReady,
  router,
  editingLocationId,
  editingOriginalText,
  startEditingLocation,
  closeSearchPanel,
}: {
  stops: SearchParam;
  originName: string;
  currentDestination: string;
  isNavigationReady: boolean;
  router: ReturnType<typeof useRouter>;
  editingLocationId: string | null;
  editingOriginalText: string;
  startEditingLocation: (location: LocationItem) => void;
  closeSearchPanel: () => void;
}) => {
  // Manage all locations as a unified list
  const [locations, setLocations] = useState<LocationItem[]>(() => {
    // Load intermediate stops from URL parameter
    const stopsParam = typeof stops === 'string' ? stops : '';
    const intermediateStops = stopsParam ? stopsParam.split('|').filter(s => s.trim()) : [];
    console.log('[LOCATIONS INIT] stops param:', stops, 'parsed:', intermediateStops);

    const initialLocations: LocationItem[] = [
      { id: '1', text: originName, type: 'origin', isEditable: false },
    ];

    // Add intermediate stops from URL with coordinates lookup
    intermediateStops.forEach((stopName, index) => {
      const stopData = getBusStationByName(stopName);
      const coords = stopData?.coordinates 
        ? { lat: stopData.coordinates.latitude, lng: stopData.coordinates.longitude }
        : undefined;

      console.log('[LOCATIONS INIT] Adding stop:', stopName, 'coords:', coords);
      initialLocations.push({ 
        id: `stop-${index + 1}`, 
        text: stopName, 
        type: 'stop', 
        isEditable: true,
        coords
      });
    });

    initialLocations.push({
      id: '2',
      text: currentDestination,
      type: 'destination',
      isEditable: false,
    });

    return initialLocations;
  });

  // Track if this is the first render to avoid overwriting URL-loaded stops
  const isFirstRender = React.useRef(true);

  // Update locations when originName changes (preserve intermediate stops)
  useEffect(() => {
    // Skip on first render to allow URL params to load
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setLocations((prevLocations) => {
      const intermediateStops = prevLocations.filter(loc => loc.type === 'stop');
      return [
        { id: '1', text: originName, type: 'origin', isEditable: false },
        ...intermediateStops,
        {
          id: '2',
          text: currentDestination,
          type: 'destination',
          isEditable: false,
        },
      ];
    });
  }, [originName, currentDestination]);

  // Load intermediate stops from URL parameter
  useEffect(() => {
    const stopsParam = typeof stops === 'string' ? stops : '';
    if (!stopsParam) return;

    const stopNames = stopsParam
      .split('|')
      .filter(s => s.trim())
      .slice(0, MAX_INTERMEDIATE_STOPS);
    console.log('[URL LOAD] Loading stops from URL:', stopNames);

    setLocations((prevLocations) => {
      // Get current intermediate stops
      const currentStops = prevLocations.filter(loc => loc.type === 'stop').map(l => l.text);

      // Check if stops have changed
      if (JSON.stringify(currentStops) === JSON.stringify(stopNames)) {
        console.log('[URL LOAD] Stops unchanged, skipping');
        return prevLocations;
      }

      console.log('[URL LOAD] Updating locations with stops:', stopNames);
      const newStops: LocationItem[] = stopNames.map((stopName, index) => {
        const stopData = getBusStationByName(stopName);
        const coords = stopData?.coordinates 
          ? { lat: stopData.coordinates.latitude, lng: stopData.coordinates.longitude }
          : undefined;

        return { 
          id: `stop-${index + 1}`, 
          text: stopName, 
          type: 'stop', 
          isEditable: true,
          coords
        };
      });

      return [
        prevLocations[0], // origin
        ...newStops,
        prevLocations[prevLocations.length - 1] // destination
      ];
    });
  }, [stops, MAX_INTERMEDIATE_STOPS]);

  // Sync intermediate stops to URL
  useEffect(() => {
    if (!isNavigationReady) {
      console.log('[URL SYNC] Navigation not ready yet, skipping setParams');
      return;
    }

    const intermediateStops = locations
      .filter((l) => l.type === 'stop' && l.text && l.text.trim().length > 0)
      .map((l) => l.text.trim());

    console.log('[URL SYNC] Locations:', locations.length, 'Intermediate stops:', intermediateStops);

    if (intermediateStops.length > 0) {
      router.setParams({ stops: intermediateStops.join('|') });
    } else {
      router.setParams({ stops: undefined });
    }
  }, [locations, router, isNavigationReady]);

  const handleAddStop = () => {
    const currentStops = locations.filter((loc) => loc.type === 'stop').length;
    if (currentStops >= MAX_INTERMEDIATE_STOPS) {
      return;
    }

    const newStop: LocationItem = {
      id: Date.now().toString(),
      text: '',
      type: 'stop',
      isEditable: true,
      coords: undefined,
    };
    // Insert before the last item (destination)
    setLocations((prev) => {
      const currentStops = prev.filter((loc) => loc.type === 'stop').length;
      if (currentStops >= MAX_INTERMEDIATE_STOPS) {
        return prev;
      }

      return [
        ...prev.slice(0, -1),
        newStop,
        prev[prev.length - 1],
      ];
    });

    // Open search panel for the new stop with live editing
    startEditingLocation(newStop);
  };

  const handleRemoveLocation = (id: string) => {
    if (editingLocationId === id) {
      closeSearchPanel();
    }
    setLocations(locations.filter((loc) => loc.id !== id));
  };

  const handleUpdateLocation = (id: string, text: string) => {
    setLocations(
      locations.map((loc) => (loc.id === id ? { ...loc, text } : loc))
    );
  };

  const handleMoveUp = (index: number) => {
    // Can't move if already at top
    if (index <= 0) return;

    const newLocations = [...locations];
    // Swap with the item above
    [newLocations[index], newLocations[index - 1]] = [
      newLocations[index - 1],
      newLocations[index],
    ];
    setLocations(newLocations);
  };

  const handleMoveDown = (index: number) => {
    // Can't move if already at bottom
    if (index >= locations.length - 1) return;

    const newLocations = [...locations];
    // Swap with the item below
    [newLocations[index], newLocations[index + 1]] = [
      newLocations[index + 1],
      newLocations[index],
    ];
    setLocations(newLocations);
  };

  const revertEditingText = React.useCallback(() => {
    if (editingLocationId) {
      setLocations((prev) => prev.map((loc) => loc.id === editingLocationId ? { ...loc, text: editingOriginalText } : loc));
    }
  }, [editingLocationId, editingOriginalText]);

  // Key for intermediate stops to trigger recomputation
  const stopsKey = React.useMemo(() => {
    return JSON.stringify(
      locations
        .filter((l) => l.type === 'stop' && l.text && l.text.trim().length > 0)
        .map((l) => `${l.text.trim()}|${l.coords?.lat ?? ''}|${l.coords?.lng ?? ''}`)
    );
  }, [locations]);

  // Calculate if there are intermediate stops
  const hasIntermediateStops = useMemo(() => {
    try {
      return (JSON.parse(stopsKey) as string[]).length > 0;
    } catch {
      return false;
    }
  }, [stopsKey]);

  // Show X and drag icons when there are 3+ locations (origin + at least 1 stop + destination)
  const showControls = locations.length >= 3;
  const canAddStop = locations.filter((l) => l.type === 'stop').length < MAX_INTERMEDIATE_STOPS;

  // 🔧 TEMPORARY: Disable map when 3+ stops to isolate crash
  const numIntermediateStops = locations.filter(l => l.type === 'stop').length;
  const shouldDisableMapFor3rdStop = numIntermediateStops >= 3;

  return {
    locations,
    setLocations,
    handleAddStop,
    handleRemoveLocation,
    handleUpdateLocation,
    handleMoveUp,
    handleMoveDown,
    revertEditingText,
    stopsKey,
    hasIntermediateStops,
    showControls,
    canAddStop,
    numIntermediateStops,
    shouldDisableMapFor3rdStop,
  };
};
