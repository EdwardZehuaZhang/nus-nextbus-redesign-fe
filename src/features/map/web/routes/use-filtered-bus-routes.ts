import React, { useEffect, useRef } from 'react';

import { createBusMarkerSVG, svgToDataURL } from '@/components/bus-marker-icon';
import routeCheckpointsData from '@/data/route-checkpoints.json';
import { BUS_ROUTE_STROKE_WEIGHT } from '@/features/map/web/constants/map-config';
import { getBusArrowRotation } from '@/lib/bus-direction';

/**
 * Custom hook to render multiple bus route polylines, stops, and buses from filters
 */
export const useFilteredBusRoutes = (
  mapRef: React.RefObject<google.maps.Map | null>,
  filters: Record<string, boolean>,
  busDataByRoute: Map<string, any>,
  stopDataByRoute: Map<string, any>
) => {
  const polylinesRef = useRef<Map<string, google.maps.Polyline>>(new Map());
  const busMarkersRef = useRef<Map<string, google.maps.Marker[]>>(new Map());
  const stopMarkersRef = useRef<Map<string, google.maps.Marker[]>>(new Map());

  // Route color mapping
  const routeColors: Record<string, string> = {
    A1: '#BE1E2D',
    A2: '#E3CE0B', // Yellow (was incorrectly #E87722 orange)
    D1: '#C77DE2',
    D2: '#6F1B6F',
    L: '#BFBFBF',
    E: '#00B050',
    K: '#345A9B',
    R1: '#FF7913',
    R2: '#008200',
    P: '#838383',
  };

  useEffect(() => {
    const map = mapRef.current;
    if (!map || typeof window === 'undefined' || !window.google) return;

    // Extract active routes from filters
    const activeRoutes: string[] = [];
    Object.keys(filters).forEach((key) => {
      if (key.startsWith('bus-route-') && filters[key]) {
        const routeCode = key.replace('bus-route-', '').toUpperCase();
        activeRoutes.push(routeCode);
      }
    });

    // Remove polylines that are no longer active
    polylinesRef.current.forEach((polyline, routeCode) => {
      if (!activeRoutes.includes(routeCode)) {
        polyline.setMap(null);
        polylinesRef.current.delete(routeCode);
      }
    });

    // Remove bus markers that are no longer active
    busMarkersRef.current.forEach((markers, routeCode) => {
      if (!activeRoutes.includes(routeCode)) {
        markers.forEach((marker) => marker.setMap(null));
        busMarkersRef.current.delete(routeCode);
      }
    });

    // Remove stop markers that are no longer active
    stopMarkersRef.current.forEach((markers, routeCode) => {
      if (!activeRoutes.includes(routeCode)) {
        markers.forEach((marker) => marker.setMap(null));
        stopMarkersRef.current.delete(routeCode);
      }
    });

    // Add/update polylines, buses, and stops for active routes
    activeRoutes.forEach((routeCode) => {
      const routeColor = routeColors[routeCode] || '#274F9C';

      // Add route polyline if not exists
      if (!polylinesRef.current.has(routeCode)) {
        const checkpoints = (routeCheckpointsData as Record<string, any>)[
          routeCode
        ];

        if (checkpoints && checkpoints.length > 0) {
          const path = checkpoints.map((point: any) => ({
            lat: point.latitude,
            lng: point.longitude,
          }));

          const polyline = new google.maps.Polyline({
            path,
            geodesic: true,
            strokeColor: routeColor,
            strokeOpacity: 0.8,
            strokeWeight: BUS_ROUTE_STROKE_WEIGHT,
            map,
          });

          polylinesRef.current.set(routeCode, polyline);
        }
      }

      // Update bus markers
      const buses = busDataByRoute.get(routeCode) || [];
      const existingBusMarkers = busMarkersRef.current.get(routeCode) || [];
      existingBusMarkers.forEach((marker) => marker.setMap(null));

      // Get checkpoints for this route to calculate arrow direction
      const checkpoints = (routeCheckpointsData as Record<string, any>)[routeCode] || [];

      const newBusMarkers: google.maps.Marker[] = [];
      buses.forEach((bus: any) => {
        const { lat, lng, veh_plate, direction, speed } = bus;
        
        // Validate coordinates before creating marker
        if (
          typeof lat !== 'number' ||
          typeof lng !== 'number' ||
          isNaN(lat) ||
          isNaN(lng)
        ) {
          console.warn(`Invalid coordinates for bus ${veh_plate}:`, {
            lat,
            lng,
          });
          return;
        }
        
        const flipHorizontal = direction === 2;
        
        // Calculate arrow rotation based on next checkpoint
        const arrowRotation = getBusArrowRotation(
          { lat, lng },
          checkpoints,
          direction
        );

        const iconSvg = createBusMarkerSVG(routeColor, flipHorizontal, arrowRotation);
        const iconUrl = svgToDataURL(iconSvg);

        const marker = new google.maps.Marker({
          position: { lat, lng },
          map,
          icon: {
            url: iconUrl,
            scaledSize: new google.maps.Size(28, 28),
            anchor: new google.maps.Point(14, 14),
          },
          title: `Bus ${veh_plate}`,
          zIndex: 1000,
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; font-family: sans-serif;">
              <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">
                🚌 Bus ${veh_plate} (${routeCode})
              </div>
              <div style="font-size: 12px; color: #666;">
                Direction: ${direction === 1 ? 'Forward' : 'Reverse'}
              </div>
              <div style="font-size: 12px; color: #666;">
                Speed: ${speed || 0} km/h
              </div>
            </div>
          `,
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });

        newBusMarkers.push(marker);
      });
      busMarkersRef.current.set(routeCode, newBusMarkers);

      // DISABLED: Route-specific stop markers (redundant with general bus stop markers)
      // The general bus stop markers already show all stops with labels and proper zoom behavior
      /*
      // Update stop markers
      const stops = stopDataByRoute.get(routeCode) || [];
      const existingStopMarkers = stopMarkersRef.current.get(routeCode) || [];
      existingStopMarkers.forEach((marker) => marker.setMap(null));

      const newStopMarkers: google.maps.Marker[] = [];
      stops.forEach((stop: any) => {
        // Validate coordinates before creating marker
        if (
          typeof stop.lat !== 'number' ||
          typeof stop.lng !== 'number' ||
          isNaN(stop.lat) ||
          isNaN(stop.lng)
        ) {
          console.warn(`Invalid coordinates for stop ${stop.ShortName}:`, {
            lat: stop.lat,
            lng: stop.lng,
          });
          return;
        }
        
        const marker = new google.maps.Marker({
          position: { lat: stop.lat, lng: stop.lng },
          map,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 4, // Smaller default size
            fillColor: routeColor,
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
          },
          title: stop.name,
          zIndex: 500,
          visible: false, // Hidden by default at low zoom levels
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; font-family: sans-serif;">
              <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">
                ${stop.name}
              </div>
              <div style="font-size: 12px; color: #666;">
                Route: ${routeCode}
              </div>
            </div>
          `,
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });

        newStopMarkers.push(marker);
      });
      stopMarkersRef.current.set(routeCode, newStopMarkers);
      */
    });

    // DISABLED: Zoom listener for route-specific stop markers (no longer needed)
    /*
    // Add zoom listener to control stop marker visibility based on zoom level
    const zoomListener = map.addListener('zoom_changed', () => {
      const zoom = map.getZoom();
      if (zoom !== undefined) {
        stopMarkersRef.current.forEach((markers) => {
          markers.forEach((marker) => {
            // Show markers only at zoom level 17 or higher
            marker.setVisible(zoom >= 17);
          });
        });
      }
    });
    */

    // Cleanup on unmount
    return () => {
      // DISABLED: Remove zoom listener (no longer used)
      /*
      // Remove zoom listener
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
      */

      polylinesRef.current.forEach((polyline) => {
        polyline.setMap(null);
      });
      polylinesRef.current.clear();

      busMarkersRef.current.forEach((markers) => {
        markers.forEach((marker) => marker.setMap(null));
      });
      busMarkersRef.current.clear();

      // DISABLED: Cleanup for route-specific stop markers (no longer created)
      /*
      stopMarkersRef.current.forEach((markers) => {
        markers.forEach((marker) => marker.setMap(null));
      });
      stopMarkersRef.current.clear();
      */
    };
  }, [mapRef, filters, busDataByRoute, stopDataByRoute]);

  return { polylinesRef, busMarkersRef, stopMarkersRef };
};
