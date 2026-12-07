import React, { useEffect, useRef } from 'react';

import { type RouteCode } from '@/api/bus';
import { createCircularMarkerSVG, svgToDataURL as circularSvgToDataURL } from '@/components/circular-marker-icon';
import { NUS_PRINTERS, type Printer } from '@/data/printer-locations';
import { getSportsFacilityColor, NUS_SPORTS_FACILITIES, type SportsFacility } from '@/data/sports-facilities';

/**
 * Custom hook to render printer markers
 */
export const usePrinterMarkers = (
  mapRef: React.RefObject<google.maps.Map | null>,
  isMapCreated: boolean,
  activeRoute?: RouteCode | null,
  onPrinterSelected?: (printer: Printer) => void,
  selectedPrinterId?: string | null
) => {
  const printerMarkersRef = useRef<google.maps.Marker[]>([]);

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

    // Remove existing printer markers
    printerMarkersRef.current.forEach((marker) => marker.setMap(null));
    printerMarkersRef.current = [];

    // Don't create printer markers if a route is selected
    if (activeRoute) {
      return;
    }

    // Function to calculate scale based on zoom level (smaller than landmarks)
    const getScaleForZoom = (zoom: number): number => {
      if (zoom <= 14) {
        return 0.6;
      } else if (zoom <= 15) {
        return 0.75;
      } else if (zoom === 16) {
        return 0.9;
      } else if (zoom === 17) {
        return 1.0;
      } else if (zoom === 18) {
        return 1.15;
      } else {
        return 1.3;
      }
    };

    // Function to update printer marker sizes based on zoom
    const updatePrinterSizes = () => {
      const zoom = map.getZoom() || 16;
      const scale = getScaleForZoom(zoom);
      const baseSize = 30; // Circular markers are 30x30px

      printerMarkersRef.current.forEach((marker, index) => {
        const printer = NUS_PRINTERS[index];
        if (!printer) return;

        const scaledSize = baseSize * scale;
        const isDimmed =
          selectedPrinterId !== null && selectedPrinterId !== printer.id;
        const color = isDimmed ? '#D1D5DB' : '#FF8C00'; // Orange

        marker.setIcon({
          url: circularSvgToDataURL(createCircularMarkerSVG('printer', color)),
          scaledSize: new google.maps.Size(scaledSize, scaledSize),
          anchor: new google.maps.Point(scaledSize / 2, scaledSize / 2), // Center anchor for circular
        });
      });
    };

    // Create markers for each printer
    NUS_PRINTERS.forEach((printer) => {
      const initialZoom = map.getZoom() || 16;
      const initialScale = getScaleForZoom(initialZoom);
      const initialSize = 30 * initialScale;
      const isDimmed =
        selectedPrinterId !== null && selectedPrinterId !== printer.id;
      const color = isDimmed ? '#D1D5DB' : '#FF8C00'; // Orange

      const marker = new google.maps.Marker({
        position: printer.coordinates,
        map,
        icon: {
          url: circularSvgToDataURL(createCircularMarkerSVG('printer', color)),
          scaledSize: new google.maps.Size(initialSize, initialSize),
          anchor: new google.maps.Point(initialSize / 2, initialSize / 2),
        },
        title: `${printer.building} Printer`,
        zIndex: 500,
      });

      marker.addListener('click', () => {
        console.log('[PrinterMarker] Clicked on:', printer.building);
        if (onPrinterSelected) {
          onPrinterSelected(printer);
        }
      });

      printerMarkersRef.current.push(marker);
    });

    // Add zoom change listener to update sizes
    const zoomListener = map.addListener('zoom_changed', updatePrinterSizes);

    // Cleanup
    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
      printerMarkersRef.current.forEach((marker) => marker.setMap(null));
    };
  }, [mapRef, isMapCreated, activeRoute, onPrinterSelected, selectedPrinterId]);

  return printerMarkersRef;
};

// Hook to manage and display sports facility markers (gyms, pools, badminton courts)
export const useSportsFacilityMarkers = (
  mapRef: React.RefObject<google.maps.Map | null>,
  isMapCreated: boolean,
  activeRoute?: RouteCode | null,
  onFacilitySelected?: (facility: SportsFacility) => void,
  selectedFacilityId?: string | null
) => {
  const facilityMarkersRef = useRef<google.maps.Marker[]>([]);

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

    // Remove existing facility markers
    facilityMarkersRef.current.forEach((marker) => marker.setMap(null));
    facilityMarkersRef.current = [];

    // Don't create facility markers if a route is selected
    if (activeRoute) {
      return;
    }

    // Function to calculate scale based on zoom level (smaller than landmarks)
    const getScaleForZoom = (zoom: number): number => {
      if (zoom <= 14) {
        return 0.6;
      } else if (zoom <= 15) {
        return 0.75;
      } else if (zoom === 16) {
        return 0.9;
      } else if (zoom === 17) {
        return 1.0;
      } else if (zoom === 18) {
        return 1.15;
      } else {
        return 1.3;
      }
    };

    // Function to update facility marker sizes based on zoom
    const updateFacilitySizes = () => {
      const zoom = map.getZoom() || 16;
      const scale = getScaleForZoom(zoom);
      const baseSize = 30; // Circular markers are 30x30px

      facilityMarkersRef.current.forEach((marker, index) => {
        const facility = NUS_SPORTS_FACILITIES[index];
        if (!facility) return;

        const scaledSize = baseSize * scale;
        const isDimmed =
          selectedFacilityId !== null && selectedFacilityId !== facility.id;
        const color = isDimmed
          ? '#D1D5DB'
          : getSportsFacilityColor(facility.type);

        marker.setIcon({
          url: circularSvgToDataURL(createCircularMarkerSVG(facility.type, color)),
          scaledSize: new google.maps.Size(scaledSize, scaledSize),
          anchor: new google.maps.Point(scaledSize / 2, scaledSize / 2), // Center anchor for circular
        });
      });
    };

    // Create markers for each sports facility
    NUS_SPORTS_FACILITIES.forEach((facility) => {
      const initialZoom = map.getZoom() || 16;
      const initialScale = getScaleForZoom(initialZoom);
      const initialSize = 30 * initialScale;
      const isDimmed =
        selectedFacilityId !== null && selectedFacilityId !== facility.id;
      const color = isDimmed
        ? '#D1D5DB'
        : getSportsFacilityColor(facility.type);

      const marker = new google.maps.Marker({
        position: facility.coordinates,
        map,
        icon: {
          url: circularSvgToDataURL(createCircularMarkerSVG(facility.type, color)),
          scaledSize: new google.maps.Size(initialSize, initialSize),
          anchor: new google.maps.Point(initialSize / 2, initialSize / 2),
        },
        title: facility.name,
        zIndex: 500,
      });

      marker.addListener('click', () => {
        console.log('[SportsFacilityMarker] Clicked on:', facility.name);
        if (onFacilitySelected) {
          onFacilitySelected(facility);
        }
      });

      facilityMarkersRef.current.push(marker);
    });

    // Add zoom change listener to update sizes
    const zoomListener = map.addListener('zoom_changed', updateFacilitySizes);

    // Cleanup
    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
      facilityMarkersRef.current.forEach((marker) => marker.setMap(null));
    };
  }, [mapRef, isMapCreated, activeRoute, onFacilitySelected, selectedFacilityId]);

  return facilityMarkersRef;
};
