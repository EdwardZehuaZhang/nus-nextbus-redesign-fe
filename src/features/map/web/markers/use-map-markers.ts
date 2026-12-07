import React, { useEffect, useRef } from 'react';

import { type RouteCode } from '@/api/bus';
import { type LatLng } from '@/api/google-maps';
import { PADDING } from '@/features/map/web/constants/map-config';
import { createMarker } from '@/features/map/web/markers/marker-icons';

export const addMarkersAndFitBounds = ({
  map,
  origin,
  waypoints,
  destination,
  onMarkerPress,
  shouldFitBounds = true,
}: {
  map: google.maps.Map;
  origin?: LatLng;
  waypoints?: LatLng[];
  destination?: LatLng;
  onMarkerPress?: (
    type: 'origin' | 'destination' | 'waypoint',
    index?: number
  ) => void;
  shouldFitBounds?: boolean;
}): google.maps.Marker[] => {
  const markers: google.maps.Marker[] = [];
  const bounds = new google.maps.LatLngBounds();
  let hasMarkers = false;

  // Don't create origin marker - we already have the user location marker
  // if (origin) {
  //   const marker = createMarker({
  //     position: { lat: origin.lat, lng: origin.lng },
  //     map,
  //     title: 'Your Location',
  //     color: '#274F9C',
  //     scale: 10,
  //     onClick: () => onMarkerPress?.('origin'),
  //   });
  //   if (marker) {
  //     markers.push(marker);
  //     bounds.extend(marker.getPosition()!);
  //     hasMarkers = true;
  //   }
  // }

  // Still extend bounds with origin position for proper map fitting
  if (origin) {
    bounds.extend({ lat: origin.lat, lng: origin.lng });
    hasMarkers = true;
  }

  waypoints?.forEach((waypoint, index) => {
    const marker = createMarker({
      position: { lat: waypoint.lat, lng: waypoint.lng },
      map,
      title: `Stop ${index + 1}`,
      color: '#FF8C00',
      scale: 8,
      onClick: () => onMarkerPress?.('waypoint', index),
    });
    if (marker) {
      markers.push(marker);
      bounds.extend(marker.getPosition()!);
      hasMarkers = true;
    }
  });

  // Don't create destination marker here - it's handled by useDestinationMarker hook
  // This prevents the default circle marker from appearing
  if (destination) {
    // Just extend bounds to include destination for proper map framing
    bounds.extend(new google.maps.LatLng(destination.lat, destination.lng));
    hasMarkers = true;
  }

  if (hasMarkers && shouldFitBounds) {
    map.fitBounds(bounds, PADDING);
  }

  return markers;
};

export const useMapMarkers = ({
  mapRef,
  origin,
  destination,
  waypoints = [],
  onMarkerPress,
  activeRoute,
}: {
  mapRef: React.MutableRefObject<google.maps.Map | null>;
  origin?: LatLng;
  destination?: LatLng;
  waypoints?: LatLng[];
  onMarkerPress?: (
    type: 'origin' | 'destination' | 'waypoint',
    index?: number
  ) => void;
  activeRoute?: RouteCode | null;
}) => {
  const markersRef = useRef<google.maps.Marker[]>([]);
  const hasFitBoundsRef = useRef(false);

  useEffect(() => {
    if (!mapRef.current || typeof window === 'undefined' || !window.google)
      return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    // Note: We now allow markers even when activeRoute is set, so internal routes show origin/dest
    // Only fit bounds on the first render or when there are no markers yet
    const shouldFitBounds = !hasFitBoundsRef.current;
    
    markersRef.current = addMarkersAndFitBounds({
      map: mapRef.current,
      origin,
      waypoints,
      destination,
      onMarkerPress,
      shouldFitBounds,
    });

    // Mark that we've done the initial fit
    if (shouldFitBounds) {
      hasFitBoundsRef.current = true;
    }

    return () => {
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
    };
  }, [origin, destination, waypoints, onMarkerPress, mapRef, activeRoute]);

  // Reset hasFitBoundsRef when activeRoute changes to null (user clears route)
  useEffect(() => {
    if (!activeRoute) {
      hasFitBoundsRef.current = false;
    }
  }, [activeRoute]);
};
