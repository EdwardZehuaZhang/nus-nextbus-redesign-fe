import polyline from '@mapbox/polyline';
import React, { useEffect, useRef } from 'react';

import { type RouteStep } from '@/api/google-routes';
import { ROUTE_FIT_BOUNDS_PADDING } from '@/features/map/web/constants/map-config';
import { getTransitLineColor } from '@/lib/transit-colors';

export const useMapPolyline = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  routePolyline?: string,
  routeSteps?: RouteStep[]
) => {
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const hasFitBoundsRef = useRef(false);

  useEffect(() => {
    if (!mapRef.current || typeof window === 'undefined' || !window.google)
      return;

    // Clear existing polylines
    polylinesRef.current.forEach((poly) => poly.setMap(null));
    polylinesRef.current = [];

    // Only fit bounds on first render
    const shouldFitBounds = !hasFitBoundsRef.current;

    // If we have individual steps, render them with different colors
    if (routeSteps && routeSteps.length > 0) {
      const bounds = new google.maps.LatLngBounds();

      routeSteps.forEach((step) => {
        if (!step.polyline?.encodedPolyline) return;

        const decodedPath = polyline
          .decode(step.polyline.encodedPolyline)
          .map(([lat, lng]) => ({ lat, lng }));

        // Determine color based on travel mode
        let strokeColor = '#9CA3AF'; // Default gray for walking
        let polylineOptions: google.maps.PolylineOptions = {
          path: decodedPath,
          geodesic: true,
          strokeColor,
          strokeOpacity: 1.0,
          strokeWeight: 4,
          map: mapRef.current,
        };

        if (step.travelMode === 'TRANSIT' && step.transitDetails) {
          const lineName =
            step.transitDetails.transitLine.nameShort ||
            step.transitDetails.transitLine.name;

          // Try to get color from API first
          const apiColor = step.transitDetails.transitLine.color;
          if (apiColor) {
            strokeColor = apiColor.startsWith('#') ? apiColor : `#${apiColor}`;
          } else {
            // Fallback to helper function
            strokeColor = getTransitLineColor(lineName);
          }
          polylineOptions.strokeColor = strokeColor;
          polylineOptions.zIndex = 10; // Higher z-index for solid transit lines
        } else if (step.travelMode === 'WALK') {
          strokeColor = '#274F9C'; // Blue for walking
          // Make walking segments dotted (same style as connector lines)
          polylineOptions.strokeColor = strokeColor;
          polylineOptions.strokeOpacity = 0;
          polylineOptions.zIndex = 5; // Lower z-index for dotted walking lines
          polylineOptions.icons = [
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
          ];
        }

        const stepPolyline = new google.maps.Polyline(polylineOptions);

        polylinesRef.current.push(stepPolyline);

        // Extend bounds for this step
        decodedPath.forEach((point) => bounds.extend(point));
      });

      // Fit map to show all steps
      if (!bounds.isEmpty() && shouldFitBounds) {
        mapRef.current.fitBounds(bounds, ROUTE_FIT_BOUNDS_PADDING);
        hasFitBoundsRef.current = true;
      }
    }
    // Fallback to single polyline if no steps provided
    else if (routePolyline) {
      const decodedPath = polyline
        .decode(routePolyline)
        .map(([lat, lng]) => ({ lat, lng }));

      const singlePolyline = new google.maps.Polyline({
        path: decodedPath,
        geodesic: true,
        strokeColor: '#274F9C',
        strokeOpacity: 1.0,
        strokeWeight: 4,
        map: mapRef.current,
      });

      polylinesRef.current.push(singlePolyline);

      // Fit map bounds to show entire route
      const bounds = new google.maps.LatLngBounds();
      decodedPath.forEach((point) => bounds.extend(point));
      if (shouldFitBounds) {
        mapRef.current.fitBounds(bounds, ROUTE_FIT_BOUNDS_PADDING);
        hasFitBoundsRef.current = true;
      }
    }

    return () => {
      polylinesRef.current.forEach((poly) => poly.setMap(null));
    };
  }, [routePolyline, routeSteps, mapRef]);
};
