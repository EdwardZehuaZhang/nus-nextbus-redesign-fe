import React, { useEffect, useRef } from 'react';

import { type ActiveBus, type RouteCode, useCheckpoints } from '@/api/bus';
import { createBusMarkerSVG, svgToDataURL } from '@/components/bus-marker-icon';
import { getBusArrowRotation } from '@/lib/bus-direction';

// Hook to render real-time bus location markers
export const useBusMarkers = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  isMapCreated: boolean,
  activeBuses: ActiveBus[],
  routeColor: string = '#274F9C',
  activeRoute?: RouteCode | null
) => {
  const busMarkersRef = useRef<google.maps.Marker[]>([]);
  const { data: checkpointsData } = useCheckpoints(activeRoute ?? 'A1');

  useEffect(() => {
    if (!isMapCreated || !mapRef.current || typeof window === 'undefined' || !window.google) {
      return;
    }

    const map = mapRef.current;

    // Remove existing bus markers
    busMarkersRef.current.forEach((marker) => marker.setMap(null));
    busMarkersRef.current = [];

    // Get route checkpoints for calculating direction
    const checkpoints = activeRoute
      ? checkpointsData?.CheckPointResult?.CheckPoint || []
      : [];

    // Create new markers for each active bus
    activeBuses.forEach((bus) => {
      const { lat, lng, veh_plate, direction } = bus;

      // Use horizontal flip for reverse direction instead of rotation
      const flipHorizontal = direction === 2;

      // Calculate arrow rotation based on next checkpoint
      const arrowRotation = getBusArrowRotation(
        { lat, lng },
        checkpoints,
        direction
      );

      const iconSvg = createBusMarkerSVG(routeColor, flipHorizontal, arrowRotation);
      const iconUrl = svgToDataURL(iconSvg);

      // Create marker
      const marker = new google.maps.Marker({
        position: { lat, lng },
        map,
        icon: {
          url: iconUrl,
          scaledSize: new google.maps.Size(28, 28),
          anchor: new google.maps.Point(14, 14), // Center the icon
        },
        visibleBusStopsColor,
        title: `Bus ${veh_plate}`,
        zIndex: 1000, // Ensure buses appear above routes
      });

      // Add info window with bus details
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; font-family: sans-serif;">
            <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">
              🚌 Bus ${veh_plate}
            </div>
            <div style="font-size: 12px; color: #666;">
              Direction: ${direction === 1 ? 'Forward' : 'Reverse'}
            </div>
            <div style="font-size: 12px; color: #666;">
              Speed: ${bus.speed} km/h
            </div>
          </div>
        `,
      });

      // Show info window on click
      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      busMarkersRef.current.push(marker);
    });
  }, [mapRef, isMapCreated, activeBuses, routeColor, activeRoute]);

  return busMarkersRef;
};
