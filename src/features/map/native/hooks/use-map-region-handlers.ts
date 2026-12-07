import debounce from 'lodash.debounce';
import React, { useRef, useState } from 'react';
import MapView, { type Region } from 'react-native-maps';

import { getZoomLevel } from '../utils/camera';

/**
 * Region change handlers, compass heading state and heading reset
 */
export function useMapRegionHandlers({
  mapRef,
  setCurrentRegion,
  setEffectiveZoomLevel,
}: {
  mapRef: React.RefObject<MapView | null>;
  setCurrentRegion: React.Dispatch<React.SetStateAction<Region>>;
  setEffectiveZoomLevel: React.Dispatch<React.SetStateAction<number>>;
}) {
  // Zoom gesture tracking - pause expensive recalculations during active gestures
  const isGestureActiveRef = useRef(false);
  const gestureTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mapHeading, setMapHeading] = useState(0);
  const [isCompassVisible, setIsCompassVisible] = useState(false);

  // Handle region changes with aggressive gesture detection and proper throttling
  const handleRegionChange = (region: Region) => {
    // Mark gesture as active when region changes rapidly
    if (!isGestureActiveRef.current) {
      isGestureActiveRef.current = true;
    }
    
    // Clear previous timeout and set new one
    if (gestureTimeoutRef.current) {
      clearTimeout(gestureTimeoutRef.current);
    }
    
    // Immediately update currentRegion for clustering/bounds calculations
    // This is OK because it's used for viewport windowing, not visual rendering
    setCurrentRegion(region);
    
    // Defer effectiveZoomLevel update for 350ms after gesture stops
    // This prevents expensive SVG regenerations during active zoom gestures
    gestureTimeoutRef.current = setTimeout(() => {
      const newZoom = getZoomLevel(region.latitudeDelta);
      setEffectiveZoomLevel(newZoom);
      isGestureActiveRef.current = false;
    }, 350);
  };

  // onRegionChangeComplete: called when user finishes gesture + stops region from changing
  // Throttle this to avoid rapid successive updates that can queue up and cause jank
  const updateCompassFromCamera = React.useCallback(async () => {
    if (!mapRef.current) return;
    try {
      const camera = await mapRef.current.getCamera();
      const heading = typeof camera.heading === 'number' ? camera.heading : 0;
      const normalizedHeading = Math.abs(heading) < 1 ? 0 : heading;
      setMapHeading(normalizedHeading);
      setIsCompassVisible(Math.abs(normalizedHeading) > 1);
    } catch {
      // Ignore camera read errors
    }
  }, []);

  const handleRegionChangeDebounced = React.useMemo(
    () => debounce((region: Region) => {
      // This is a safety update to sync state if setCurrentRegion wasn't called during gesture
      // Usually the handleRegionChange callback fires during gesture, so this is rarely invoked
      setCurrentRegion(region);
      updateCompassFromCamera();
    }, 150),  // Reduced from 350ms to 150ms for snappier response after gesture ends
    [updateCompassFromCamera]
  );

  const resetMapHeading = React.useCallback(async () => {
    if (!mapRef.current) return;
    try {
      const camera = await mapRef.current.getCamera();
      mapRef.current.animateCamera(
        {
          heading: 0,
          pitch: camera.pitch,
          center: camera.center,
          zoom: camera.zoom,
        },
        { duration: 250 }
      );
      setMapHeading(0);
      setIsCompassVisible(false);
    } catch {
      // Ignore camera errors
    }
  }, []);

  return {
    handleRegionChange,
    handleRegionChangeDebounced,
    resetMapHeading,
    mapHeading,
    isCompassVisible,
    isGestureActiveRef,
    gestureTimeoutRef,
  };
}
