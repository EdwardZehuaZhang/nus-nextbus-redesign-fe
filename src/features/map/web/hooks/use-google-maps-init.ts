import React, { useEffect, useRef } from 'react';

import { loadGoogleMapsScript } from '@/features/map/web/utils/load-google-maps';
import { addCoordinateListener, applyVerticalOffset, createMapInstance, preventContextMenu } from '@/features/map/web/utils/map-instance';

// Custom hooks
export const useGoogleMapsInit = (
  mapContainerRef: React.RefObject<HTMLDivElement | null>,
  initialRegion: { latitude: number; longitude: number },
  hasRoutePolyline: boolean = false
) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [isMapCreated, setIsMapCreated] = React.useState(false);

  useEffect(() => {
    loadGoogleMapsScript()
      .then(() => {
        setIsLoaded(true);
      })
      .catch((error) => {
        console.error('Failed to load Google Maps:', error);
      });
  }, []);

  useEffect(() => {
    if (!isLoaded || !mapContainerRef.current || !window.google) {
      console.log('[MAP INIT] ⏸️ Not ready - isLoaded:', isLoaded, 'hasContainer:', !!mapContainerRef.current, 'hasGoogle:', !!window.google);
      return;
    }

    if (!mapRef.current) {
      console.log('[MAP INIT] 🗺️ Creating map instance with initialRegion:', {
        lat: initialRegion.latitude,
        lng: initialRegion.longitude,
        hasRoutePolyline
      });
      try {
        mapRef.current = createMapInstance(
          mapContainerRef.current,
          initialRegion
        );
        console.log('[MAP INIT] ✅ Map instance created successfully at:', {
          lat: initialRegion.latitude,
          lng: initialRegion.longitude
        });
        addCoordinateListener(mapRef.current);
        // Move the chosen target slightly upward on the viewport so it isn't
        // obscured by the bottom panel. Offset value can be tuned if needed.
        // Skip vertical offset if we have a route polyline (it will fitBounds instead)
        if (!hasRoutePolyline) {
          console.log('[MAP INIT] 📍 Applying vertical offset to:', {
            lat: initialRegion.latitude,
            lng: initialRegion.longitude
          });
          try {
            applyVerticalOffset(
              mapRef.current,
              { lat: initialRegion.latitude, lng: initialRegion.longitude },
              200 // increase offset so the focal point appears higher on the viewport
            );
          } catch (e) {
            console.error('[MAP INIT] ❌ Error applying vertical offset:', e);
          }
        } else {
          console.log('[MAP INIT] ⏭️ Skipping vertical offset (has route polyline)');
        }
        if (mapContainerRef.current) {
          preventContextMenu(mapContainerRef.current);
        }
        setIsMapCreated(true);
      } catch (error) {
        console.error('[MAP INIT] ❌ Error creating map:', error);
      }
    } else {
      console.log('[MAP INIT] ℹ️ Map already exists, initialRegion changed to:', {
        lat: initialRegion.latitude,
        lng: initialRegion.longitude
      });
    }
  }, [isLoaded, initialRegion, mapContainerRef, hasRoutePolyline]);

  // Pan to new center when initialRegion changes (after map is already created)
  // Skip this if we have a route polyline (the polyline hook will handle bounds)
  useEffect(() => {
    if (mapRef.current && isMapCreated && !hasRoutePolyline) {
      console.log('[MAP PAN] 📍 Panning to new center:', {
        lat: initialRegion.latitude,
        lng: initialRegion.longitude,
        zoom: 15
      });
      mapRef.current.panTo({
        lat: initialRegion.latitude,
        lng: initialRegion.longitude,
      });
      mapRef.current.setZoom(15); // Zoom level for city-scale view
    } else {
      console.log('[MAP PAN] ⏭️ Skipping pan - mapCreated:', isMapCreated, 'hasRoutePolyline:', hasRoutePolyline);
    }
  }, [
    initialRegion.latitude,
    initialRegion.longitude,
    isMapCreated,
    hasRoutePolyline,
  ]);

  return { mapRef, isMapCreated };
};
