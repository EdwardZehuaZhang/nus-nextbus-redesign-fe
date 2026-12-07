import React, { useEffect, useRef, useState } from 'react';
import MapView, { type Region } from 'react-native-maps';

import type { RouteCode } from '@/api/bus';
import { useActiveBuses, useBusStops, useCheckpoints } from '@/api/bus';
import { useLocation } from '@/lib/hooks/use-location';
import { useMapClustering } from '@/lib/hooks/use-map-clustering';

import { DEFAULT_REGION, PRIORITY_STOPS, ROUTE_COLORS, ZOOM_18_KEY_STOPS } from '../constants';
import type { InteractiveMapProps, MapSelection } from '../types';
import { getZoomLevel, isValidInitialRegion, regionToCamera } from '../utils/camera';
import { logRoute } from '../utils/log-route';
import { buildCustomMapStyle } from '../utils/map-style';
import { buildAllRoutesPrecomputed } from '../utils/route-precompute';
import { getLabelSizeByZoomBucket } from '../utils/scale';
import { useBusStopLabels } from './use-bus-stop-labels';
import { useBusStopMarkers } from './use-bus-stop-markers';
import { useDeferredActiveRoute } from './use-deferred-active-route';
import { useMapCameraEffects } from './use-map-camera-effects';
import { useMapInitialPosition } from './use-map-initial-position';
import { useMapRegionHandlers } from './use-map-region-handlers';
import { useMarkerPressHandlers } from './use-marker-press-handlers';
import { usePlacePressHandlers } from './use-place-press-handlers';
import { useRouteFilterSync } from './use-route-filter-sync';
import { useRouteFit } from './use-route-fit';
import { useRouteGeometry } from './use-route-geometry';
import { useRouteStopMembership } from './use-route-stop-membership';

/**
 * All state, effects and handlers of the native InteractiveMap. Hooks are called in the
 * same order as the original single-file component, so effect order is unchanged.
 */
export function useMapController({
  origin,
  destination,
  waypoints = [],
  routePolyline,
  onMarkerPress,
  initialRegion = DEFAULT_REGION,
  style,
  mapType: externalMapType,
  onMapTypeChangeReady,
  showD1Route: _showD1Route = false,
  activeRoute: _activeRoute = null,
  onActiveRouteChange: _onActiveRouteChange,
  showBusStops = false,
  showLandmarks = true,
  showMapControls: _showMapControls = true,
  visibleBusStops,
  showOriginMarker = true,
  visibleBusStopsColor,
  mapFilters = {},
  onMapFiltersChange: _onMapFiltersChange,
  routeSteps,
  internalRoutePolylines,
  onMapItemSelect,
  enablePlaceDetails = true,
  selectedMapItem,
  forceResetCenter = false,
  showRouteConnectors = false,
}: InteractiveMapProps) {
  const mapRef = useRef<MapView>(null);
  const [internalMapType, setInternalMapType] = useState<
    'standard' | 'satellite' | 'hybrid' | 'terrain'
  >('standard');

  // Bearing calculation cache to avoid recalculating every 20 seconds
  const bearingCacheRef = useRef<Map<string, number>>(new Map());

  const [effectiveZoomLevel, setEffectiveZoomLevel] = useState(0);

  // Calculate effective active route (priority: filter panel > nearest stops prop)
  const selectedFilterRoute = React.useMemo(() => {
    const codes = Object.entries(mapFilters)
      .filter(([key, value]) => key.startsWith('bus-route-') && !!value)
      .map(([key]) => key.replace('bus-route-', '').toUpperCase());
    return codes.length === 1 ? (codes[0] as RouteCode) : null;
  }, [mapFilters]);

  const effectiveActiveRoute = selectedFilterRoute || _activeRoute;
  const deferredActiveRoute = useDeferredActiveRoute(effectiveActiveRoute);
  const safeInitialRegion = React.useMemo(
    () => (isValidInitialRegion(initialRegion) ? initialRegion : DEFAULT_REGION),
    [initialRegion]
  );
  // On Android, Google Maps SDK natively uses zoom levels (not latitudeDelta).
  // initialRegion's delta-to-zoom conversion is unreliable on Android (shows world view).
  // initialCamera with an explicit zoom bypasses this issue entirely.
  const safeInitialCamera = React.useMemo(
    () => regionToCamera(safeInitialRegion),
    [safeInitialRegion]
  );
  const [currentRegion, setCurrentRegion] = useState<Region>(safeInitialRegion);
  const [mapReady, setMapReady] = useState(false);
  const hasSetInitialRegion = useRef(false);
  const isInitializing = useRef(true);

  const emitSelection = React.useCallback(
    (selection: MapSelection | null) => {
      onMapItemSelect?.(selection);
    },
    [onMapItemSelect]
  );

  // Get user's current location from hook
  const { coords: userLocation } = useLocation();

  // Debug: Log user location (dev only)
  // useEffect(() => {
  //   if (!__DEV__) return;
  //   console.log('[USER_LOCATION] Location update:', {
  //     hasLocation: !!userLocation,
  //     latitude: userLocation?.latitude,
  //     longitude: userLocation?.longitude,
  //     heading: userLocation?.heading,
  //     accuracy: userLocation?.accuracy,
  //   });
  // }, [userLocation]);

  // Initialize currentRegion with initialRegion when it changes, force reset map center when
  // requested (e.g., on navigation screen focus) and mark the map ready shortly after mount
  useMapInitialPosition({
    mapRef,
    mapReady,
    setMapReady,
    setCurrentRegion,
    forceResetCenter,
    routePolyline,
    internalRoutePolylines,
    safeInitialRegion,
    safeInitialCamera,
  });

  // Calculate Google Maps zoom level from latitudeDelta
  // Formula: zoom = ln(360 / latitudeDelta) / ln(2)
  // This matches Google Maps zoom levels (0 = world, 21 = building)
  // Add MOBILE_ZOOM_OFFSET to align with web zoom behavior
  const currentZoom = getZoomLevel(currentRegion.latitudeDelta);

  // Initialize effectiveZoomLevel on first mount or currentZoom change
  React.useEffect(() => {
    if (effectiveZoomLevel === 0) {
      setEffectiveZoomLevel(currentZoom);
    }
  }, []);

  const mapBounds = React.useMemo(() => {
    const lat = currentRegion.latitude;
    const lng = currentRegion.longitude;
    const latDelta = currentRegion.latitudeDelta;
    const lngDelta = currentRegion.longitudeDelta;
    return {
      ne: { lat: lat + latDelta / 2, lng: lng + lngDelta / 2 },
      sw: { lat: lat - latDelta / 2, lng: lng - lngDelta / 2 },
    };
  }, [currentRegion]);

  // Generate custom map style based on zoom level to hide/show POI, road, and transit labels
  const customMapStyle = React.useMemo(() => buildCustomMapStyle(currentZoom), [currentZoom]);

  const {
    handleRegionChangeDebounced,
    resetMapHeading,
    mapHeading,
    isCompassVisible,
    isGestureActiveRef,
    gestureTimeoutRef,
  } = useMapRegionHandlers({ mapRef, setCurrentRegion, setEffectiveZoomLevel });

  const { data: busStopsData } = useBusStops();

  const { routeCoordinates, transitSegments, connectorSegments, mapViewKey } = useRouteGeometry({
    routePolyline,
    internalRoutePolylines,
    routeSteps,
    origin,
    destination,
    userLocation,
    selectedMapItem,
    showRouteConnectors,
  });

  useMapCameraEffects({
    currentZoom,
    effectiveZoomLevel,
    isGestureActiveRef,
    gestureTimeoutRef,
    mapRef,
    internalRoutePolylines,
    routePolyline,
    origin,
    destination,
    routeCoordinates,
  });

  // Helper function to check if a stop should be shown at current zoom
  const shouldShowStop = (stopName: string): boolean => {
    // If visibleBusStops is provided, use that filter
    if (visibleBusStops && visibleBusStops.length > 0) {
      return visibleBusStops.includes(stopName);
    }

    // Show based on zoom level:
    // - Zoom 13 and below: Hide all stops
    // - Zoom 14: Show only 4 key stops
    // - Zoom 15-16: Show priority stops
    // - Zoom 17+: Show all stops
    
    if (currentZoom <= 13) {
      return false; // Hide all stops at zoom 13 and below
    } else if (currentZoom === 14) {
      const isKeyStop = ZOOM_18_KEY_STOPS.some((p) => stopName === p || stopName.trim() === p);
      return isKeyStop; // Show only 4 key stops at zoom 14
    } else if (currentZoom >= 15 && currentZoom <= 16) {
      // Show priority stops at zoom 15-16
      const isPriority = PRIORITY_STOPS.some((p) => stopName === p || stopName.trim() === p);
      return isPriority;
    } else if (currentZoom >= 17) {
      // Show all stops at zoom 17+
      return true;
    } else {
      // Default: hide
      return false;
    }
  };

  const visibleBusStopsSet = React.useMemo(() => {
    return new Set(visibleBusStops ?? []);
  }, [visibleBusStops]);

  useEffect(() => {
    if (onMapTypeChangeReady) {
      onMapTypeChangeReady((newMapType) => {
        setInternalMapType(newMapType);
      });
    }
  }, [onMapTypeChangeReady]);

  // Static route colors (no API dependency)
  const routeColors: Record<string, string> = React.useMemo(() => ROUTE_COLORS, []);

  // Fetch live bus locations for the active route
  // PERFORMANCE: Pause polling during active zoom gestures to prevent marker flicker
  const { data: activeBusesData } = useActiveBuses(
    effectiveActiveRoute as RouteCode,
    !!effectiveActiveRoute && !isGestureActiveRef.current
  );
  const activeBuses = activeBusesData?.ActiveBusResult?.activebus || [];
  const routeColor = effectiveActiveRoute ? routeColors[effectiveActiveRoute] : '#274F9C';

  // Fetch checkpoints for bearing calculation
  const { data: checkpointsData } = useCheckpoints(
    effectiveActiveRoute as RouteCode
  );
  const checkpoints = effectiveActiveRoute
    ? checkpointsData?.CheckPointResult?.CheckPoint || []
    : [];

  // Derive active bus route codes from mapFilters (e.g. keys: bus-route-a1)
  const activeBusRouteCodes = React.useMemo(() => {
    const codes = Object.entries(mapFilters)
      .filter(([key, value]) => key.startsWith('bus-route-') && !!value)
      .map(([key]) => key.replace('bus-route-', '').toUpperCase());
    logRoute('Active bus route codes from filters', { codes });
    return codes;
  }, [mapFilters]);

  // Only render ACTIVE route polylines - prevents AIRGoogleMap insertReactSubview crash
  // Pre-render ALL bus routes once with stable coordinate arrays (like academic/residences)
  // Visibility is controlled by strokeColor, never by mounting/unmounting children
  // OPTIMIZATION: Includes coordinate simplification + pre-computed colors
  const allRoutesPrecomputed = React.useMemo(
    () => buildAllRoutesPrecomputed(routeColors),
    [routeColors]
  );

  // Precompute route -> stop membership map (near checkpoint) on first load
  const routeStopMembershipRef = useRouteStopMembership({ busStopsData, routeColors });

  useRouteFilterSync({
    _activeRoute,
    mapFilters,
    _onMapFiltersChange,
    selectedFilterRoute,
    _onActiveRouteChange,
  });

  const { isStopVisibleForActiveRoutes, allBusStops, clusteredInputMarkers } = useBusStopMarkers({
    busStopsData,
    deferredActiveRoute,
    routeStopMembershipRef,
    activeBusRouteCodes,
    shouldShowStop,
    currentRegion,
    currentZoom,
    visibleBusStops,
  });

  const { displayMarkers: clusteredMarkers } = useMapClustering(
    clusteredInputMarkers,
    currentZoom,
    mapBounds
  );

  // Extract individual filter values to ensure proper re-rendering
  const filterImportant = mapFilters?.important ?? false;
  const filterBusStops = mapFilters?.['bus-stops'] ?? false;
  const filterAcademic = mapFilters?.academic ?? false;
  const filterResidences = mapFilters?.residences ?? false;


  // Determine what to show based on filters
  const isRouteActive = !!deferredActiveRoute;
  const shouldShowLandmarks = showLandmarks && filterImportant;
  const shouldShowPrinters = (mapFilters?.printers ?? false) && currentZoom !== 14 && !isRouteActive;
  const shouldShowSports = (mapFilters?.sports ?? false) && currentZoom !== 14 && !isRouteActive;
  const shouldShowCanteens = (mapFilters?.canteens ?? false) && currentZoom !== 14 && !isRouteActive;
  // Fix: Only show bus stops if BOTH showBusStops prop AND filterBusStops are true, OR if visibleBusStops is provided
  const shouldShowBusStops = (showBusStops && filterBusStops) || (visibleBusStops && visibleBusStops.length > 0);
  const shouldShowAcademic = filterAcademic;
  const shouldShowResidences = filterResidences;

  // NOTE: Keep circles/labels mounted; control visibility via opacity
  // This avoids AIRGoogleMap insertReactSubview crash from child reordering on iOS.

  // Log bus stop visibility summary
  useEffect(() => {
    if (shouldShowBusStops && clusteredInputMarkers.length > 0) {
    }
  }, [clusteredInputMarkers, currentZoom, shouldShowBusStops, allBusStops.length]);

  const selectedPrinterId =
    selectedMapItem?.type === 'printer' ? selectedMapItem.printer.id : null;
  const selectedSportsFacilityId =
    selectedMapItem?.type === 'sports' ? selectedMapItem.facility.id : null;
  const selectedCanteenId =
    selectedMapItem?.type === 'canteen' ? selectedMapItem.canteen.id : null;
  const selectedBusStopId =
    selectedMapItem?.type === 'place' && selectedMapItem.place.type === 'bus-stop'
      ? selectedMapItem.place.stopId || selectedMapItem.place.name
      : null;

  const { getBusStopColor, busStopLabelProps, labelImages, handleLabelImageReady } = useBusStopLabels({
    allBusStops,
    deferredActiveRoute,
    shouldShowBusStops,
    activeBusRouteCodes,
    routeStopMembershipRef,
    selectedBusStopId,
    isStopVisibleForActiveRoutes,
    currentZoom,
    visibleBusStops,
    visibleBusStopsColor,
    visibleBusStopsSet,
    routeColors,
    shouldShowStop,
  });

  const { hasFitToRoute, latestHasRouteDataRef } = useRouteFit({
    mapRef,
    mapReady,
    origin,
    destination,
    waypoints,
    routePolyline,
    internalRoutePolylines,
    routeCoordinates,
  });

  const { handleLandmarkPress, handleBusStopPress, handlePoiClick } = usePlacePressHandlers({
    enablePlaceDetails,
    emitSelection,
  });

  const {
    handleOriginPress,
    handleDestinationPress,
    handleWaypointPress,
    handlePrinterPress,
    handleSportsFacilityPress,
    handleCanteenPress,
    handleMapMarkerPress,
  } = useMarkerPressHandlers({
    onMarkerPress,
    emitSelection,
    allBusStops,
    handleLandmarkPress,
    handleBusStopPress,
  });

  // Compute label render data for off-screen SVG generation
  const labelZoom = effectiveZoomLevel > 0 ? effectiveZoomLevel : currentZoom;
  const { fontSize: labelFontSize, strokeWidth: labelStrokeWidth } = getLabelSizeByZoomBucket(labelZoom);

  return {
    style,
    externalMapType,
    internalMapType,
    mapRef,
    mapViewKey,
    safeInitialCamera,
    safeInitialRegion,
    setMapReady,
    latestHasRouteDataRef,
    hasFitToRoute,
    handleRegionChangeDebounced,
    handleMapMarkerPress,
    handlePoiClick,
    customMapStyle,
    currentZoom,
    effectiveZoomLevel,
    labelZoom,
    labelFontSize,
    labelStrokeWidth,
    labelImages,
    handleLabelImageReady,
    busStopLabelProps,
    allBusStops,
    shouldShowBusStops,
    isStopVisibleForActiveRoutes,
    shouldShowStop,
    getBusStopColor,
    handleBusStopPress,
    shouldShowAcademic,
    shouldShowResidences,
    shouldShowLandmarks,
    handleLandmarkPress,
    selectedPrinterId,
    shouldShowPrinters,
    handlePrinterPress,
    selectedSportsFacilityId,
    shouldShowSports,
    handleSportsFacilityPress,
    selectedCanteenId,
    shouldShowCanteens,
    handleCanteenPress,
    userLocation,
    origin,
    showOriginMarker,
    waypoints,
    destination,
    handleOriginPress,
    handleWaypointPress,
    handleDestinationPress,
    connectorSegments,
    transitSegments,
    routeCoordinates,
    allRoutesPrecomputed,
    effectiveActiveRoute,
    activeBusRouteCodes,
    activeBuses,
    checkpoints,
    routeColor,
    bearingCacheRef,
    isCompassVisible,
    mapHeading,
    resetMapHeading,
  };
}
