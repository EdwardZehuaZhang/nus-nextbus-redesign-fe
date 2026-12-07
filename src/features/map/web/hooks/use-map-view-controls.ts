import React, { useEffect } from 'react';

// Hook to dynamically control Google Maps POI visibility based on zoom level
export const usePOIVisibilityControl = (
  mapRef: React.RefObject<google.maps.Map | null>,
  isMapCreated: boolean
) => {
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapCreated) {
      return;
    }

    const updatePOIVisibility = () => {
      const zoom = map.getZoom() || 16;
      console.log('Current zoom level:', zoom);
      const showDetails = zoom >= 16; // Show POIs and road labels when zoomed in to 17 or more

      // Update map styles dynamically
      map.setOptions({
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: showDetails ? 'on' : 'off' }],
          },
          {
            featureType: 'poi.business',
            stylers: [{ visibility: showDetails ? 'on' : 'off' }],
          },
          // Control road labels based on zoom level
          {
            featureType: 'road',
            elementType: 'labels',
            stylers: [{ visibility: showDetails ? 'on' : 'off' }],
          },
          {
            featureType: 'road.arterial',
            elementType: 'labels',
            stylers: [{ visibility: showDetails ? 'on' : 'off' }],
          },
          {
            featureType: 'road.local',
            elementType: 'labels',
            stylers: [{ visibility: showDetails ? 'on' : 'off' }],
          },
          // Always hide transit labels to avoid clutter
          {
            featureType: 'transit',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
          {
            featureType: 'transit.station',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
          {
            featureType: 'transit.station.rail',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
          {
            featureType: 'transit.line',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
        ],
      });
    };

    // Set up zoom change listener
    const zoomListener = map.addListener('zoom_changed', updatePOIVisibility);

    // Initial update
    updatePOIVisibility();

    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
    };
  }, [mapRef, isMapCreated]);
};

// Control tilt (45-degree view) based on zoom level for satellite/hybrid views
// Only enable tilt at zoom level 19+, not at 18
export const useTiltControl = (
  mapRef: React.RefObject<google.maps.Map | null>,
  isMapCreated: boolean
) => {
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapCreated) {
      return;
    }

    const updateTilt = () => {
      const zoom = map.getZoom() || 16;
      const mapTypeId = map.getMapTypeId();

      // Only control tilt for satellite and hybrid views
      if (mapTypeId === 'satellite' || mapTypeId === 'hybrid') {
        // Enable 45-degree tilt only at zoom level 19 or higher
        // At zoom 18 and below, keep it top-down (tilt = 0)
        if (zoom >= 19) {
          map.setTilt(45);
        } else {
          map.setTilt(0);
        }
      }
    };

    // Set up listeners for both zoom and map type changes
    const zoomListener = map.addListener('zoom_changed', updateTilt);
    const mapTypeListener = map.addListener('maptypeid_changed', updateTilt);

    // Initial update
    updateTilt();

    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
      if (mapTypeListener) {
        google.maps.event.removeListener(mapTypeListener);
      }
    };
  }, [mapRef, isMapCreated]);
};
