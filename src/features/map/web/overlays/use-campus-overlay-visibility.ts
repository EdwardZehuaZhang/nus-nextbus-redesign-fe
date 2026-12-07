import React, { useEffect } from 'react';

import { createD1BusRoute } from '@/features/map/web/overlays/campus-overlays';
import { type CampusOverlayRefs } from '@/features/map/web/overlays/use-campus-overlay-refs';

export const useCampusOverlayVisibility = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  isMapLoaded: boolean,
  showD1Route: boolean,
  showAcademicOverlays: boolean,
  showResidences: boolean,
  refs: CampusOverlayRefs
) => {
  const {
    d1RouteRef,
    orangeAreaRef,
    blueAreaRef,
    darkBlueAreaRef,
    yellowAreaRef,
    darkOrangeAreaRef,
    cdeAreaRef,
    fassAreaRef,
    combizAreaRef,
    lawAreaRef,
    greenAreaRef,
    yellowOverlayRef,
    blueOverlayRef,
    redOverlayRef,
    red2OverlayRef,
    blue2OverlayRef,
    green2OverlayRef,
    yellow3OverlayRef,
    blue3OverlayRef,
    red3OverlayRef,
    captOverlayRef,
    rc4OverlayRef,
    rvrcOverlayRef,
    tembusuOverlayRef,
    valourOverlayRef,
    orangeLabelRef,
    blueLabelRef,
    darkBlueLabelRef,
    yellowLabelRef,
    darkOrangeLabelRef,
    cdeLabelRef,
    fassLabelRef,
    combizLabelRef,
    lawLabelRef,
    greenLabelRef,
    yellowOverlayLabelRef,
    blueOverlayLabelRef,
    redOverlayLabelRef,
    red2OverlayLabelRef,
    blue2OverlayLabelRef,
    green2OverlayLabelRef,
    yellow3OverlayLabelRef,
    blue3OverlayLabelRef,
    red3OverlayLabelRef,
    captLabelRef,
    rc4LabelRef,
    rvrcLabelRef,
    tembusuLabelRef,
    valourLabelRef,
  } = refs;

  // Separate effect for D1 route visibility
  useEffect(() => {
    const map = mapRef.current;

    if (
      !map ||
      !isMapLoaded ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      return;
    }

    if (showD1Route && !d1RouteRef.current) {
      // Create and show D1 route
      // eslint-disable-next-line react-compiler/react-compiler -- refs are passed in from useNUSCampusHighlight
      d1RouteRef.current = createD1BusRoute(map);
    } else if (!showD1Route && d1RouteRef.current) {
      // Hide D1 route
      d1RouteRef.current.setMap(null);
      d1RouteRef.current = null;
    }
  }, [mapRef, isMapLoaded, showD1Route]);

  // Separate effect for academic overlays visibility
  useEffect(() => {
    const map = mapRef.current;

    // Don't run if map isn't loaded or overlays aren't created yet
    if (!map || !isMapLoaded) {
      return;
    }

    // Toggle visibility of all academic overlays
    const overlays = [
      orangeAreaRef.current,
      blueAreaRef.current,
      darkBlueAreaRef.current,
      yellowAreaRef.current,
      darkOrangeAreaRef.current,
      cdeAreaRef.current,
      fassAreaRef.current,
      combizAreaRef.current,
      lawAreaRef.current,
    ];

    const labels = [
      orangeLabelRef.current,
      blueLabelRef.current,
      darkBlueLabelRef.current,
      yellowLabelRef.current,
      darkOrangeLabelRef.current,
      cdeLabelRef.current,
      fassLabelRef.current,
      combizLabelRef.current,
      lawLabelRef.current,
    ];

    overlays.forEach((overlay) => {
      if (overlay) {
        overlay.setMap(showAcademicOverlays ? map : null);
      }
    });

    labels.forEach((label) => {
      if (label) {
        label.setMap(showAcademicOverlays ? map : null);
      }
    });
  }, [showAcademicOverlays, mapRef, isMapLoaded]);

  // Separate effect for residence overlays visibility
  useEffect(() => {
    const map = mapRef.current;

    // Don't run if map isn't loaded or overlays aren't created yet
    if (!map || !isMapLoaded) {
      return;
    }

    // Toggle visibility of all residence overlays
    const overlays = [
      greenAreaRef.current,
      yellowOverlayRef.current,
      blueOverlayRef.current,
      redOverlayRef.current,
      red2OverlayRef.current,
      blue2OverlayRef.current,
      green2OverlayRef.current,
      yellow3OverlayRef.current,
      blue3OverlayRef.current,
      red3OverlayRef.current,
      captOverlayRef.current,
      rc4OverlayRef.current,
      rvrcOverlayRef.current,
      tembusuOverlayRef.current,
      valourOverlayRef.current,
    ];

    const labels = [
      greenLabelRef.current,
      yellowOverlayLabelRef.current,
      blueOverlayLabelRef.current,
      redOverlayLabelRef.current,
      red2OverlayLabelRef.current,
      blue2OverlayLabelRef.current,
      green2OverlayLabelRef.current,
      yellow3OverlayLabelRef.current,
      blue3OverlayLabelRef.current,
      red3OverlayLabelRef.current,
      captLabelRef.current,
      rc4LabelRef.current,
      rvrcLabelRef.current,
      tembusuLabelRef.current,
      valourLabelRef.current,
    ];

    overlays.forEach((overlay) => {
      if (overlay) {
        overlay.setMap(showResidences ? map : null);
      }
    });

    labels.forEach((label) => {
      if (label) {
        label.setMap(showResidences ? map : null);
      }
    });
  }, [showResidences, mapRef, isMapLoaded]);

  // Effect to handle zoom-based font size updates for academic area labels
  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !isMapLoaded ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      return;
    }

    // Function to calculate font size based on zoom level
    const getFontSizeForZoom = (zoom: number): number => {
      // Base font size at zoom 16 (default)
      if (zoom <= 13) {
        return 0; // Hidden at zoom 13 and below
      } else if (zoom === 14) {
        return 9; // Smaller at far zoom
      } else if (zoom === 15) {
        return 12; // Slightly smaller
      } else if (zoom === 16) {
        return 14; // Default size
      } else if (zoom === 17) {
        return 16; // Slightly larger
      } else if (zoom === 18) {
        return 18; // Larger
      } else {
        return 20; // Maximum size at high zoom
      }
    };

    // Function to update all label font sizes and visibility
    const updateLabelSizes = () => {
      const zoom = map.getZoom() || 16;
      const fontSize = getFontSizeForZoom(zoom);
      const shouldHide = zoom <= 13;

      const labels = [
        orangeLabelRef.current,
        blueLabelRef.current,
        darkBlueLabelRef.current,
        yellowLabelRef.current,
        darkOrangeLabelRef.current,
        cdeLabelRef.current,
        fassLabelRef.current,
        combizLabelRef.current,
        lawLabelRef.current,
      ];

      labels.forEach((label) => {
        if (label) {
          if (shouldHide) {
            // Hide the label by setting map to null
            label.setMap(null);
          } else {
            // Show the label if academic overlays are enabled
            if (showAcademicOverlays) {
              label.setMap(map);
            }
            // Update font size
            if (typeof (label as any).updateFontSize === 'function') {
              (label as any).updateFontSize(fontSize);
            }
          }
        }
      });
    };

    // Set up zoom change listener
    const zoomListener = map.addListener('zoom_changed', updateLabelSizes);

    // Initial update
    updateLabelSizes();

    // Cleanup
    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
    };
  }, [mapRef, isMapLoaded, showAcademicOverlays]);

  // Effect to handle zoom-based visibility for hall labels (show only at zoom >= 17)
  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !isMapLoaded ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      return;
    }

    // Function to update hall label visibility based on zoom level
    const updateHallLabelVisibility = () => {
      const zoom = map.getZoom() || 16;
      const shouldShow = zoom >= 17 && showResidences;

      const hallLabels = [
        greenLabelRef.current, // PGPR
        yellowOverlayLabelRef.current, // Light House
        blueOverlayLabelRef.current, // Pioneer House
        redOverlayLabelRef.current, // Helix House
        red2OverlayLabelRef.current, // King Edward VII Hall
        blue2OverlayLabelRef.current, // Sheares Hall
        green2OverlayLabelRef.current, // Kent Ridge Hall
        yellow3OverlayLabelRef.current, // Temasek Hall
        blue3OverlayLabelRef.current, // Eusoff Hall
        red3OverlayLabelRef.current, // Raffles Hall
        captLabelRef.current, // CAPT
        rc4LabelRef.current, // RC4
        rvrcLabelRef.current, // Ridge View Residential College
        tembusuLabelRef.current, // Tembusu College
        valourLabelRef.current, // Valour House
      ];

      hallLabels.forEach((label) => {
        if (label) {
          if (shouldShow) {
            label.setMap(map);
            // Update font size to trigger redraw with correct positioning
            if (typeof (label as any).updateFontSize === 'function') {
              (label as any).updateFontSize(14);
            }
          } else {
            label.setMap(null);
          }
        }
      });
    };

    // Set up zoom change listener
    const zoomListener = map.addListener('zoom_changed', updateHallLabelVisibility);

    // Initial update
    updateHallLabelVisibility();

    // Cleanup
    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
    };
  }, [mapRef, isMapLoaded, showResidences]);
};
