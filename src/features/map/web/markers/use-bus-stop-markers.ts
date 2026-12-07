import React, { useEffect, useRef } from 'react';

import { type BusStop, type RouteCode, useBusStops, usePickupPoints } from '@/api/bus';

// Hook to render bus stop markers with labels
export const useBusStopMarkers = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  isMapCreated: boolean,
  showBusStops: boolean,
  activeRoute?: RouteCode | null,
  routeColor?: string,
  visibleBusStopsColor?: string,
  visibleBusStops?: string[], // Optional array of stop names to show
  onBusStopSelected?: (stop: BusStop) => void,
  selectedStopId?: string | null
) => {
  const circleMarkersRef = useRef<google.maps.Marker[]>([]);
  const labelMarkersRef = useRef<google.maps.Marker[]>([]);
  const { data: busStopsData } = useBusStops();
  const { data: pickupPointsData } = usePickupPoints(activeRoute as RouteCode);

  useEffect(() => {
    if (
      !mapRef.current ||
      !isMapCreated ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      return;
    }

    // Clear existing markers
    circleMarkersRef.current.forEach((marker) => marker.setMap(null));
    labelMarkersRef.current.forEach((marker) => marker.setMap(null));
    circleMarkersRef.current = [];
    labelMarkersRef.current = [];

    if (!showBusStops || !busStopsData?.BusStopsResult?.busstops) {
      return;
    }

    const map = mapRef.current;
    const busStops = busStopsData.BusStopsResult.busstops;
    const visibleBusStopsSet = new Set(visibleBusStops ?? []);

    // Get the pickup points for the active route (stops that belong to this route)
    const routeStopNames = new Set<string>();
    if (activeRoute && pickupPointsData?.PickupPointResult?.pickuppoint) {
      pickupPointsData.PickupPointResult.pickuppoint.forEach((pp: any) => {
        routeStopNames.add(pp.ShortName);
      });
    }

    // Log all bus stop names to debug
    console.log(
      'All bus stops:',
      busStops.map((s: BusStop) => ({
        name: s.name,
        ShortName: s.ShortName,
        caption: s.caption,
      }))
    );

    // Priority stops shown at zoom level 14 (minimal set of key locations)
    const zoom14PriorityStops = [
      'KR MRT',
      'PGP',
      'COM 3',
      'KR Bus Ter',
      'CLB',
      'EA',
      'Museum',
      'UTown',
      'UHC',
      'S 17',
      'UHall',
      'TCOMS',
    ];

    // Priority stops that should be shown at zoom level 15-16 (expanded key locations)
    // Use exact matches for ShortName to avoid partial matching issues
    const priorityStops = [
      'BIZ 2',
      'COM 3',
      'TCOMS',
      'PGP',
      'PGP Foyer',
      'KR MRT',
      'S 17',
      'UHall',
      'UHC',
      'YIH',
      'Museum',
      'Kent Vale',
      'EA',
      'UTown',
      'SDE3',
      'KR Bus Ter',
      'Ventus',
      'CLB',
      'Opp NUSS',
      'College Gr',
      'BG MRT',
      'OTH Bldg',
    ];

    // Function to check if a stop is a zoom 14 priority stop
    const isZoom14PriorityStop = (stop: BusStop) => {
      return zoom14PriorityStops.some(
        (priority) =>
          stop.ShortName === priority || stop.ShortName.trim() === priority
      );
    };

    // Function to check if a stop is a priority stop (zoom 15-16)
    const isPriorityStop = (stop: BusStop) => {
      // Use exact match for ShortName to avoid "UHall" matching "Opp UHall"
      const isMatch = priorityStops.some(
        (priority) =>
          stop.ShortName === priority || stop.ShortName.trim() === priority
      );
      return isMatch;
    };

    // Function to check if a stop belongs to the active route
    const belongsToRoute = (stop: BusStop) => {
      return routeStopNames.has(stop.ShortName);
    };

    // Function to update marker visibility based on zoom
    const updateMarkersVisibility = () => {
      const zoom = map.getZoom() || 16;
      const showAllStops = zoom >= 17; // Show all stops when zoomed in (17+ is close zoom)

      // If visibleBusStops is provided, ONLY show those stops (used for internal route display)
      if (visibleBusStops && visibleBusStops.length > 0) {
        const visibleStopsSet = new Set(visibleBusStops);
        
        console.log('🚌 [MAP DEBUG] visibleBusStops:', visibleBusStops);
        console.log('🚌 [MAP DEBUG] labelMarkers count:', labelMarkersRef.current.length);
        
        // Handle circle markers - show only specified stops when zoomed in
        circleMarkersRef.current.forEach((marker) => {
          const title = marker.getTitle();
          const isVisible = title ? visibleStopsSet.has(title) : false;
          marker.setVisible(isVisible && showAllStops);
        });

        // Handle label markers - show only specified stops (labels visible at all zoom levels)
        labelMarkersRef.current.forEach((marker) => {
          const title = marker.getTitle();
          const isVisible = title ? visibleStopsSet.has(title) : false;
          console.log('🚌 [MAP DEBUG] Label marker title:', title, 'should show:', isVisible);
          marker.setVisible(isVisible);
        });
        return; // Skip all other logic
      }

      // If a route is selected, only show stops belonging to that route
      if (activeRoute) {
        // Handle circle markers - show only route stops AND only when zoomed in
        circleMarkersRef.current.forEach((marker) => {
          const title = marker.getTitle();
          const belongsToActiveRoute = title
            ? routeStopNames.has(title)
            : false;
          marker.setVisible(belongsToActiveRoute && showAllStops); // Added zoom check
        });

        // Handle label markers - show route stops (labels visible at all zoom levels)
        labelMarkersRef.current.forEach((marker) => {
          const title = marker.getTitle();
          const belongsToActiveRoute = title
            ? routeStopNames.has(title)
            : false;
          marker.setVisible(belongsToActiveRoute);
        });
      } else {
        // No route selected - use default priority behavior
        // Handle circle markers - hide when zoomed out, show all when zoomed in
        circleMarkersRef.current.forEach((marker) => {
          marker.setVisible(showAllStops);
        });

        // Handle label markers - show priority when zoomed out, all when zoomed in
        labelMarkersRef.current.forEach((marker) => {
          const title = marker.getTitle();
          // Use exact match instead of includes to avoid "UHall" matching "Opp UHall"
          const isZoom14Priority = title
            ? zoom14PriorityStops.some((p) => title === p || title.trim() === p)
            : false;
          const isPriority = title
            ? priorityStops.some((p) => title === p || title.trim() === p)
            : false;

          // Show based on zoom level:
          // - Zoom 17+: Show all stops
          // - Zoom 15-16: Show priority stops
          // - Zoom 14 and below: Show only zoom14 priority stops
          let shouldShow = false;
          if (showAllStops) {
            shouldShow = true; // Zoom 17+
          } else if (zoom >= 15) {
            shouldShow = isPriority; // Zoom 15-16
          } else {
            shouldShow = isZoom14Priority; // Zoom 14 and below
          }

          marker.setVisible(shouldShow);
        });
      }
    };

    // Function to update label sizes based on zoom level
    const updateLabelSizes = () => {
      const zoom = map.getZoom() || 16;
      // Start scaling at zoom 17 when roads/POIs become visible
      // At zoom 16 and below: 12px (original)
      // At zoom 17: 14px (when roads/buildings show)
      // At zoom 18: 16px
      // At zoom 19+: 18px
      let fontSize = 12;
      let strokeWidth = 3;

      if (zoom >= 17) {
        fontSize = Math.min(18, 12 + (zoom - 16) * 2);
        strokeWidth = Math.min(4, 3 + (zoom - 16) * 0.3);
      }

      labelMarkersRef.current.forEach((marker, index) => {
        const stop = busStops[index];
        if (!stop) return;

        const isStopPriority = isPriorityStop(stop);
        const isRouteStop = belongsToRoute(stop);
        const isDimmed =
          selectedStopId !== null && selectedStopId !== (stop.name || stop.ShortName);
        const stopColor = isDimmed
          ? '#D1D5DB'
          : visibleBusStopsColor && visibleBusStopsSet.has(stop.ShortName)
            ? visibleBusStopsColor
            : activeRoute && isRouteStop && routeColor
              ? routeColor
              : '#274F9C';
        const labelBelow = shouldLabelBelow(stop);
        const svgAnchorY = labelBelow ? 5 : 25;

        const newIcon = {
          url:
            'data:image/svg+xml;charset=UTF-8,' +
            encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="250" height="40" overflow="hidden">
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="-1" dy="0">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="1" dy="0">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="0" dy="-1">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="0" dy="1">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="-1" dy="-1">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="-1" dy="1">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="1" dy="-1">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="1" dy="1">${stop.ShortName}</text>
              <text x="125" y="20" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="${stopColor}" text-anchor="middle" dominant-baseline="middle">${stop.ShortName}</text>
            </svg>
          `),
          anchor: new google.maps.Point(125, svgAnchorY),
        };

        marker.setIcon(newIcon);
      });
    };

    const updateCircleColors = () => {
      circleMarkersRef.current.forEach((marker, index) => {
        const stop = busStops[index];
        if (!stop) return;

        const isRouteStop = belongsToRoute(stop);
        const isDimmed =
          selectedStopId !== null && selectedStopId !== (stop.name || stop.ShortName);
        const stopColor = isDimmed
          ? '#D1D5DB'
          : visibleBusStopsColor && visibleBusStopsSet.has(stop.ShortName)
            ? visibleBusStopsColor
            : activeRoute && isRouteStop && routeColor
              ? routeColor
              : '#274F9C';

        marker.setIcon({
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: stopColor,
          fillOpacity: 0.8,
          strokeColor: '#FFFFFF',
          strokeWeight: 2,
          scale: 4,
        });
      });
    };

    // Helper function to find if this stop should have label below (south) or above (north)
    const shouldLabelBelow = (stop: BusStop) => {
      // Find nearby stops (within ~50 meters / 0.0005 degrees)
      const nearbyStops = busStops.filter((otherStop: BusStop) => {
        if (otherStop.ShortName === stop.ShortName) return false;
        const latDiff = Math.abs(otherStop.latitude - stop.latitude);
        const lngDiff = Math.abs(otherStop.longitude - stop.longitude);
        return latDiff < 0.0005 && lngDiff < 0.0005;
      });

      // If there are nearby stops, check if this stop is more southern (lower latitude)
      if (nearbyStops.length > 0) {
        const hasStopToNorth = nearbyStops.some(
          (otherStop: BusStop) => otherStop.latitude > stop.latitude
        );
        return hasStopToNorth; // Label below if this stop is more south (has stops north of it)
      }

      return false; // Default to label above
    };

    busStops.forEach((stop: BusStop) => {
      // Validate coordinates before creating marker
      if (
        typeof stop.latitude !== 'number' ||
        typeof stop.longitude !== 'number' ||
        isNaN(stop.latitude) ||
        isNaN(stop.longitude)
      ) {
        console.warn(`Invalid coordinates for stop ${stop.ShortName}:`, {
          lat: stop.latitude,
          lng: stop.longitude,
        });
        return;
      }

      const isStopPriority = isPriorityStop(stop);
      const isRouteStop = belongsToRoute(stop);

      // Determine the color to use
      const isDimmed =
        selectedStopId !== null && selectedStopId !== (stop.name || stop.ShortName);
      const stopColor = isDimmed
        ? '#D1D5DB'
        : visibleBusStopsColor && visibleBusStopsSet.has(stop.ShortName)
          ? visibleBusStopsColor
          : activeRoute && isRouteStop && routeColor
            ? routeColor
            : '#274F9C';

      // Determine label position based on nearby stops
      const labelBelow = shouldLabelBelow(stop);
      const labelOffsetLat = labelBelow ? -0.0001 : 0.0001; // Negative offset moves south
      const svgAnchorY = labelBelow ? 5 : 25; // Anchor point changes based on position

      // Create circle marker
      const marker = new google.maps.Marker({
        position: { lat: stop.latitude, lng: stop.longitude },
        map: map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: stopColor,
          fillOpacity: 0.8,
          strokeColor: '#FFFFFF',
          strokeWeight: 2,
          scale: 4, // Reduced from 6 to make circles smaller
        },
        title: stop.ShortName, // Use short name for hover tooltip
        zIndex: 600, // Higher than Google Maps pins (500)
        visible: false, // Circles hidden by default when zoomed out
      });

      // Create label marker with dynamic position
      const label = new google.maps.Marker({
        position: { lat: stop.latitude + labelOffsetLat, lng: stop.longitude },
        map: map,
        icon: {
          url:
            'data:image/svg+xml;charset=UTF-8,' +
            encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="200" height="30" overflow="hidden">
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="-1" dy="0">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="1" dy="0">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="0" dy="-1">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="0" dy="1">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="-1" dy="-1">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="-1" dy="1">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="1" dy="-1">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" text-anchor="middle" dominant-baseline="middle" dx="1" dy="1">${stop.ShortName}</text>
              <text x="100" y="20" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="${stopColor}" text-anchor="middle" dominant-baseline="middle">${stop.ShortName}</text>
            </svg>
          `),
          anchor: new google.maps.Point(100, svgAnchorY),
        },
        title: stop.ShortName, // Add title to label too for filtering
        zIndex: 601, // Higher than both Google Maps pins (500) and bus stop circles
        visible: activeRoute ? isRouteStop : isStopPriority, // Show route stops if route selected, else priority stops
      });

      if (onBusStopSelected) {
        marker.addListener('click', () => onBusStopSelected(stop));
        label.addListener('click', () => onBusStopSelected(stop));
      }

      circleMarkersRef.current.push(marker);
      labelMarkersRef.current.push(label);
    });

    // Set up zoom change listener to update both visibility and size
    const zoomListener = map.addListener('zoom_changed', () => {
      updateMarkersVisibility();
      updateLabelSizes();
      updateCircleColors();
    });

    // Initial visibility and size update
    updateMarkersVisibility();
    updateLabelSizes();
    updateCircleColors();

    return () => {
      if (zoomListener) {
        google.maps.event.removeListener(zoomListener);
      }
      circleMarkersRef.current.forEach((marker) => marker.setMap(null));
      labelMarkersRef.current.forEach((marker) => marker.setMap(null));
      circleMarkersRef.current = [];
      labelMarkersRef.current = [];
    };
  }, [
    mapRef,
    isMapCreated,
    showBusStops,
    busStopsData,
    activeRoute,
    pickupPointsData,
    routeColor,
    visibleBusStopsColor,
    visibleBusStops,
    onBusStopSelected,
    selectedStopId,
  ]);

  // Update circle colors when route color or visibility changes
  useEffect(() => {
    if (!busStopsData?.BusStopsResult?.busstops) {
      return;
    }

    const busStops = busStopsData.BusStopsResult.busstops;
    const visibleBusStopsSet = new Set(visibleBusStops ?? []);

    // Get the pickup points for the active route (stops that belong to this route)
    const routeStopNames = new Set<string>();
    if (activeRoute && pickupPointsData?.PickupPointResult?.pickuppoint) {
      pickupPointsData.PickupPointResult.pickuppoint.forEach((pp: any) => {
        routeStopNames.add(pp.ShortName);
      });
    }

    // Helper function to check if a stop belongs to the active route
    const belongsToRoute = (stop: BusStop) => {
      return routeStopNames.has(stop.ShortName);
    };

    // Update circle colors
    circleMarkersRef.current.forEach((marker, index) => {
      const stop = busStops[index];
      if (!stop) return;

      const isRouteStop = belongsToRoute(stop);
      const isDimmed =
        selectedStopId !== null && selectedStopId !== (stop.name || stop.ShortName);
      const stopColor = isDimmed
        ? '#D1D5DB'
        : visibleBusStopsColor && visibleBusStopsSet.has(stop.ShortName)
          ? visibleBusStopsColor
          : activeRoute && isRouteStop && routeColor
            ? routeColor
            : '#274F9C';

      marker.setIcon({
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: stopColor,
        fillOpacity: 0.8,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
        scale: 4,
      });
    });
  }, [
    busStopsData,
    activeRoute,
    pickupPointsData,
    routeColor,
    visibleBusStopsColor,
    visibleBusStops,
    selectedStopId,
  ]);
};
