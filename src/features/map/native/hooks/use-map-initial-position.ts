import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import MapView, { type Camera, type Region } from 'react-native-maps';

import type { InteractiveMapProps } from '../types';

/**
 * Initial region sync, forced re-centering and the map-ready fallback timer
 */
export function useMapInitialPosition({
  mapRef,
  mapReady,
  setMapReady,
  setCurrentRegion,
  forceResetCenter,
  routePolyline,
  internalRoutePolylines,
  safeInitialRegion,
  safeInitialCamera,
}: {
  mapRef: React.RefObject<MapView | null>;
  mapReady: boolean;
  setMapReady: React.Dispatch<React.SetStateAction<boolean>>;
  setCurrentRegion: React.Dispatch<React.SetStateAction<Region>>;
  forceResetCenter: boolean;
  routePolyline: InteractiveMapProps['routePolyline'];
  internalRoutePolylines: InteractiveMapProps['internalRoutePolylines'];
  safeInitialRegion: Region;
  safeInitialCamera: Camera;
}) {
  // Initialize currentRegion with initialRegion when it changes
  useEffect(() => {
    setCurrentRegion(safeInitialRegion);
  }, [safeInitialRegion]);

  // Force reset map center when requested (e.g., on navigation screen focus)
  useEffect(() => {
    if (!forceResetCenter || !mapReady || !mapRef.current) {
      return;
    }
    
    const hasRouteData = routePolyline || internalRoutePolylines;
    
    if (hasRouteData) {
      return;
    }
    
    // On Android, use animateCamera with explicit zoom for reliable positioning.
    // animateToRegion's delta-to-zoom conversion is unreliable on Android.
    if (Platform.OS === 'android') {
      mapRef.current.animateCamera(safeInitialCamera, { duration: 100 });
    } else {
      mapRef.current.animateToRegion(safeInitialRegion, 100);
    }
  }, [
    forceResetCenter,
    mapReady,
    routePolyline,
    internalRoutePolylines,
    safeInitialRegion,
    safeInitialCamera,
  ]);

  // Fallback: mark map ready shortly after mount to avoid blocking live markers
  useEffect(() => {
    if (mapReady) return;
    const timeout = setTimeout(() => {
      if (mapRef.current) {
        setMapReady(true);
      }
    }, 800);
    return () => clearTimeout(timeout);
  }, [mapReady]);
}
