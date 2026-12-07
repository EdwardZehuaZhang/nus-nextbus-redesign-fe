import React, { useEffect, useRef } from 'react';

import { type RouteCode } from '@/api/bus';
import { findPlaceFromQuery } from '@/api/google-maps/places';
import { getLandmarkColor, getLandmarkMarkerSVG, NUS_LANDMARKS } from '@/components/landmark-marker-icons';

/**
 * Custom hook to render landmark markers (hospital, MRT, library, bus terminal)
 */
export const useLandmarkMarkers = (
  mapRef: React.RefObject<google.maps.Map | null>,
  isMapCreated: boolean,
  activeRoute?: RouteCode | null,
  onPlaceSelected?: (placeId: string | null) => void
) => {
  const landmarkMarkersRef = useRef<google.maps.Marker[]>([]);

  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !isMapCreated ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      return;
    }

    // Remove existing landmark markers
    landmarkMarkersRef.current.forEach((marker) => marker.setMap(null));
    landmarkMarkersRef.current = [];

    // Don't create landmark markers if a route is selected
    if (activeRoute) {
      return;
    }

    // Function to calculate scale based on zoom level
    const getScaleForZoom = (zoom: number): number => {
      // Base scale at zoom 16 (default) - reduced to 0.7 for important markers
      // Scale smaller when zoomed out, larger when zoomed in
      if (zoom <= 14) {
        return 0.49; // 0.7 * 0.7 for far zoom
      } else if (zoom <= 15) {
        return 0.595; // 0.7 * 0.85 for slightly smaller
      } else if (zoom === 16) {
        return 0.7; // 0.7 * 1.0 for default size
      } else if (zoom === 17) {
        return 0.805; // 0.7 * 1.15 for slightly larger
      } else if (zoom === 18) {
        return 0.91; // 0.7 * 1.3 for larger
      } else {
        return 1.05; // 0.7 * 1.5 for maximum size at high zoom
      }
    };

    // Function to update landmark marker sizes based on zoom
    const updateLandmarkSizes = () => {
      const zoom = map.getZoom() || 16;
      const scale = getScaleForZoom(zoom);
      const baseWidth = 40;
      const baseHeight = 52;

      landmarkMarkersRef.current.forEach((marker, index) => {
        const landmark = NUS_LANDMARKS[index];
        if (!landmark) return;

        const scaledWidth = baseWidth * scale;
        const scaledHeight = baseHeight * scale;
        const color = getLandmarkColor(landmark.type);

        marker.setIcon({
          url: getLandmarkMarkerSVG(landmark.type, color),
          scaledSize: new google.maps.Size(scaledWidth, scaledHeight),
          anchor: new google.maps.Point(scaledWidth / 2, scaledHeight),
        });
      });
    };

    // Create markers for each landmark
    NUS_LANDMARKS.forEach((landmark) => {
      const initialZoom = map.getZoom() || 16;
      const initialScale = getScaleForZoom(initialZoom);
      const initialWidth = 40 * initialScale;
      const initialHeight = 52 * initialScale;
      const color = getLandmarkColor(landmark.type);

      const marker = new google.maps.Marker({
        position: landmark.coordinates,
        map,
        icon: {
          url: getLandmarkMarkerSVG(landmark.type, color),
          scaledSize: new google.maps.Size(initialWidth, initialHeight),
          anchor: new google.maps.Point(initialWidth / 2, initialHeight),
        },
        title: landmark.name,
        zIndex: 500, // Below buses but above routes
      });

      // Add info window with landmark details
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; font-family: sans-serif; max-width: 200px;">
            <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">
              ${landmark.name}
            </div>
            <div style="font-size: 12px; color: #666;">
              ${landmark.address}
            </div>
          </div>
        `,
      });

      marker.addListener('click', async () => {
        console.log('[LandmarkMarker] Clicked on:', landmark.name, 'Place ID:', landmark.placeId);
        
        // Use text search to find the place ID if we have coordinates
        if (onPlaceSelected) {
          try {
            console.log('[LandmarkMarker] Finding place ID from backend API...');
            
            // Use backend API for finding place
            const locationBias = `point:${landmark.coordinates.lat},${landmark.coordinates.lng}`;
            const findPlaceData = await findPlaceFromQuery(
              `${landmark.name}, ${landmark.address}`,
              'textquery',
              'place_id,name',
              locationBias
            );
            
            if (findPlaceData.status === 'OK' && findPlaceData.candidates && findPlaceData.candidates.length > 0) {
              const placeId = findPlaceData.candidates[0].place_id;
              console.log('[LandmarkMarker] Found Place ID:', placeId, 'for', landmark.name);
              onPlaceSelected(placeId);
            } else {
              console.error('[LandmarkMarker] Failed to find place:', findPlaceData.status);
              // Fallback to info window
              infoWindow.open(map, marker);
            }
          } catch (error) {
            console.error('[LandmarkMarker] Error finding place:', error);
            infoWindow.open(map, marker);
          }
        } else {
          infoWindow.open(map, marker);
        }
      });

      landmarkMarkersRef.current.push(marker);
    });

    // Add zoom change listener to update sizes
    const zoomListener = map.addListener('zoom_changed', updateLandmarkSizes);

    // Cleanup
    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
      landmarkMarkersRef.current.forEach((marker) => marker.setMap(null));
    };
  }, [mapRef, isMapCreated, activeRoute]);

  return landmarkMarkersRef;
};
