import React, { useEffect, useRef } from 'react';

import { type RouteCode } from '@/api/bus';
import { svgToDataURL } from '@/components/bus-marker-icon';
import { createDestinationPinSVG } from '@/features/map/web/markers/marker-icons';

// Hook to render destination marker with Google Maps pin icon
export const useDestinationMarker = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  isMapCreated: boolean,
  destination?: { lat: number; lng: number },
  activeRoute?: RouteCode | null
) => {
  const markerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    if (
      !mapRef.current ||
      !isMapCreated ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      return;
    }

    // Remove existing marker
    if (markerRef.current) {
      markerRef.current.setMap(null);
      markerRef.current = null;
    }

    // Create new destination marker if destination exists
    // Always show destination marker (removed activeRoute check to show it with internal routes)
    if (destination) {
      // Validate destination coordinates
      if (
        typeof destination.lat !== 'number' ||
        typeof destination.lng !== 'number' ||
        isNaN(destination.lat) ||
        isNaN(destination.lng)
      ) {
        console.warn('Invalid destination coordinates:', destination);
        return;
      }
      
      const iconSvg = createDestinationPinSVG();
      const iconUrl = svgToDataURL(iconSvg);

      markerRef.current = new google.maps.Marker({
        position: destination,
        map: mapRef.current,
        icon: {
          url: iconUrl,
          scaledSize: new google.maps.Size(24, 36),
          anchor: new google.maps.Point(12, 36), // Anchor at bottom center of pin
        },
        title: 'Destination',
        zIndex: 999, // Below user location marker
        animation: google.maps.Animation.DROP, // Animated drop effect
      });
    }

    return () => {
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
    };
  }, [mapRef, isMapCreated, destination, activeRoute]);

  return markerRef;
};
