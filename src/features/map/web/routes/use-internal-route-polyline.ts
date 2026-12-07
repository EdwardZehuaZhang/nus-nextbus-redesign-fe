import React, { useEffect, useMemo, useRef } from 'react';

import { ROUTE_FIT_BOUNDS_PADDING } from '@/features/map/web/constants/map-config';

// Hook to render internal shuttle bus route polylines
export const useInternalRoutePolyline = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  internalRoutePolylines?: {
    walkToStop: google.maps.LatLngLiteral[];
    busSegment: google.maps.LatLngLiteral[];
    walkFromStop: google.maps.LatLngLiteral[];
    busRouteColor?: string;
  } | null
) => {
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const hasFitBoundsRef = useRef(false);

  // Serialize the polylines data to create a stable dependency
  const polylinesKey = useMemo(() => {
    if (!internalRoutePolylines) return null;
    
    // Safely access arrays with fallback to empty arrays
    const walkToStop = Array.isArray(internalRoutePolylines.walkToStop) 
      ? internalRoutePolylines.walkToStop 
      : [];
    const busSegment = Array.isArray(internalRoutePolylines.busSegment) 
      ? internalRoutePolylines.busSegment 
      : [];
    const walkFromStop = Array.isArray(internalRoutePolylines.walkFromStop) 
      ? internalRoutePolylines.walkFromStop 
      : [];
    
    return JSON.stringify({
      walkToStopLength: walkToStop.length,
      busSegmentLength: busSegment.length,
      walkFromStopLength: walkFromStop.length,
      busRouteColor: internalRoutePolylines.busRouteColor || '',
      // Include first and last points to detect actual route changes
      walkToStopFirst: walkToStop[0] || null,
      busSegmentFirst: busSegment[0] || null,
      walkFromStopLast: walkFromStop[walkFromStop.length - 1] || null,
    });
  }, [
    internalRoutePolylines?.walkToStop,
    internalRoutePolylines?.busSegment,
    internalRoutePolylines?.walkFromStop,
    internalRoutePolylines?.busRouteColor,
  ]);

  useEffect(() => {
    if (!mapRef.current || typeof window === 'undefined' || !window.google)
      return;

    // Clear existing polylines
    polylinesRef.current.forEach((poly) => poly.setMap(null));
    polylinesRef.current = [];

    if (!internalRoutePolylines) return;

    const bounds = new google.maps.LatLngBounds();
    const shouldFitBounds = !hasFitBoundsRef.current;

    // 1. Render walking to stop (dotted blue line)
    if (Array.isArray(internalRoutePolylines.walkToStop) && internalRoutePolylines.walkToStop.length > 0) {
      const walkToStopPolyline = new google.maps.Polyline({
        path: internalRoutePolylines.walkToStop,
        geodesic: true,
        strokeColor: '#274F9C',
        strokeOpacity: 0,
        strokeWeight: 0,
        zIndex: 5,
        icons: [
          {
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: '#274F9C',
              fillOpacity: 0.8,
              strokeColor: '#274F9C',
              strokeOpacity: 1,
              strokeWeight: 0,
              scale: 2,
            },
            offset: '0',
            repeat: '10px',
          },
        ],
        map: mapRef.current,
      });
      polylinesRef.current.push(walkToStopPolyline);
      internalRoutePolylines.walkToStop.forEach((point) => bounds.extend(point));
    }

    // 2. Render bus segment (solid colored line)
    if (Array.isArray(internalRoutePolylines.busSegment) && internalRoutePolylines.busSegment.length > 0) {
      const busColor = internalRoutePolylines.busRouteColor || '#6F1B6F'; // Default to D2 purple
      const busSegmentPolyline = new google.maps.Polyline({
        path: internalRoutePolylines.busSegment,
        geodesic: true,
        strokeColor: busColor,
        strokeOpacity: 1.0,
        strokeWeight: 4,
        zIndex: 10,
        map: mapRef.current,
      });
      polylinesRef.current.push(busSegmentPolyline);
      internalRoutePolylines.busSegment.forEach((point) => bounds.extend(point));
    }

    // 3. Render walking from stop (dotted blue line)
    if (Array.isArray(internalRoutePolylines.walkFromStop) && internalRoutePolylines.walkFromStop.length > 0) {
      const walkFromStopPolyline = new google.maps.Polyline({
        path: internalRoutePolylines.walkFromStop,
        geodesic: true,
        strokeColor: '#274F9C',
        strokeOpacity: 0,
        strokeWeight: 0,
        zIndex: 5,
        icons: [
          {
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: '#274F9C',
              fillOpacity: 0.8,
              strokeColor: '#274F9C',
              strokeOpacity: 1,
              strokeWeight: 0,
              scale: 2,
            },
            offset: '0',
            repeat: '10px',
          },
        ],
        map: mapRef.current,
      });
      polylinesRef.current.push(walkFromStopPolyline);
      internalRoutePolylines.walkFromStop.forEach((point) => bounds.extend(point));
    }

    // Fit map to show entire internal route
    if (!bounds.isEmpty() && shouldFitBounds) {
      mapRef.current.fitBounds(bounds, ROUTE_FIT_BOUNDS_PADDING);
      hasFitBoundsRef.current = true;
    }

    return () => {
      polylinesRef.current.forEach((poly) => poly.setMap(null));
    };
  }, [polylinesKey, mapRef]);
};
