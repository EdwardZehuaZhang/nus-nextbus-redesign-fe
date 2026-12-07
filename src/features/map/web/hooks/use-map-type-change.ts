import React from 'react';

import { DARK_MODE_STYLES } from '@/features/map/web/constants/map-styles';
import { type CurrentMapType } from '@/features/map/web/types';

export const useMapTypeChange = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  setCurrentMapType: (mapType: CurrentMapType) => void
) => {
  const handleMapTypeChange = React.useCallback(
    (mapType: google.maps.MapTypeId | 'dark' | 'light') => {
      setCurrentMapType(mapType); // Track current map type
      if (mapRef.current) {
        if (mapType === 'dark') {
          // Apply dark mode styles
          mapRef.current.setMapTypeId('roadmap');
          const currentStyles = mapRef.current.get('styles') || [];
          // Filter out old dark mode styles and POI hiding styles, then re-add them
          const poiStyles = currentStyles.filter(
            (style: any) =>
              style.featureType === 'poi' ||
              style.featureType === 'poi.business' ||
              style.featureType === 'transit'
          );
          mapRef.current.setOptions({
            styles: [...DARK_MODE_STYLES, ...poiStyles],
          });
        } else if (mapType === 'light') {
          // Apply light mode (standard roadmap with only POI hiding)
          mapRef.current.setMapTypeId('roadmap');
          mapRef.current.setOptions({
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }],
              },
              {
                featureType: 'poi.business',
                stylers: [{ visibility: 'off' }],
              },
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
        } else if (mapType === 'satellite') {
          // IMPORTANT: Google Maps styles API does NOT work with satellite imagery
          // The satellite map type shows imagery without labels by design
          // To show satellite imagery WITH labels, use 'hybrid' map type instead
          // Here we automatically convert 'satellite' to 'hybrid' to show labels
          mapRef.current.setMapTypeId('hybrid');
          // Clear any custom styles (styles don't apply to satellite/hybrid anyway)
          mapRef.current.setOptions({
            styles: [],
          });
        } else {
          // Standard map types (terrain, hybrid)
          mapRef.current.setMapTypeId(mapType);
          // Clear custom styles for these map types
          mapRef.current.setOptions({
            styles: [],
          });
        }
      }
    },
    []
  );

  return handleMapTypeChange;
};
