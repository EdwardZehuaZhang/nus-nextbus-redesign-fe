import React, { useEffect, useMemo, useRef, useState } from 'react';

import { type BusStop, type RouteCode, useActiveBuses } from '@/api/bus';
import { type LatLng } from '@/api/google-maps';
import { MapTypeSelector } from '@/components/map-type-selector';
import { type Printer } from '@/data/printer-locations';
import { type SportsFacility } from '@/data/sports-facilities';
import { PlaceDetailsPanel } from '@/features/map/web/components/place-details-panel';
import { PlaceLoadingPlaceholder } from '@/features/map/web/components/place-loading-placeholder';
import { PrinterDetailsCard } from '@/features/map/web/components/printer-details-card';
import { SportsFacilityDetailsCard } from '@/features/map/web/components/sports-facility-details-card';
import { DEFAULT_REGION } from '@/features/map/web/constants/map-config';
import { useActiveRouteSync } from '@/features/map/web/hooks/use-active-route-sync';
import { useFilteredRouteData } from '@/features/map/web/hooks/use-filtered-route-data';
import { useGoogleMapsInit } from '@/features/map/web/hooks/use-google-maps-init';
import { useMapFilters } from '@/features/map/web/hooks/use-map-filters';
import { useMapTypeChange } from '@/features/map/web/hooks/use-map-type-change';
import { usePOIVisibilityControl, useTiltControl } from '@/features/map/web/hooks/use-map-view-controls';
import { usePlaceDetailsClick } from '@/features/map/web/hooks/use-place-details-click';
import { useRouteColor } from '@/features/map/web/hooks/use-route-color';
import { useBusMarkers } from '@/features/map/web/markers/use-bus-markers';
import { useBusStopMarkers } from '@/features/map/web/markers/use-bus-stop-markers';
import { useDestinationMarker } from '@/features/map/web/markers/use-destination-marker';
import { usePrinterMarkers, useSportsFacilityMarkers } from '@/features/map/web/markers/use-facility-markers';
import { useLandmarkMarkers } from '@/features/map/web/markers/use-landmark-markers';
import { useMapMarkers } from '@/features/map/web/markers/use-map-markers';
import { useUserLocationMarker } from '@/features/map/web/markers/use-user-location-marker';
import { useNUSCampusHighlight } from '@/features/map/web/overlays/use-nus-campus-highlight';
import { useConnectorLines } from '@/features/map/web/routes/use-connector-lines';
import { useFilteredBusRoutes } from '@/features/map/web/routes/use-filtered-bus-routes';
import { useInternalRoutePolyline } from '@/features/map/web/routes/use-internal-route-polyline';
import { useMapPolyline } from '@/features/map/web/routes/use-map-polyline';
import { useRouteCheckpoints } from '@/features/map/web/routes/use-route-checkpoints';
import { type InteractiveMapProps } from '@/features/map/web/types';
import { isValidInitialRegion } from '@/features/map/web/utils/region';
import { useLocation } from '@/lib/hooks/use-location';

export type { MapPlaceSelection, MapSelection } from '@/features/map/web/types';

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  origin,
  destination,
  waypoints = [],
  routePolyline,
  routeSteps,
  internalRoutePolylines,
  onMarkerPress,
  initialRegion = DEFAULT_REGION,
  style,
  showD1Route = false,
  activeRoute = null,
  onActiveRouteChange,
  showLandmarks = true, // Default to true for backward compatibility
  showUserLocation = true, // Default to true for backward compatibility
  showMapControls = true, // Default to true for backward compatibility
  showBusStops = false, // Default to false for backward compatibility
  visibleBusStops, // Optional array of bus stop names to show
  visibleBusStopsColor,
  mapFilters: externalMapFilters,
  onMapFiltersChange,
  onMapTypeChangeReady,
  enablePlaceDetails = true, // Default to true for backward compatibility
  onMapItemSelect,
  selectedMapItem,
  forceResetCenter = false,
  showRouteConnectors = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [isPlaceLoading, setIsPlaceLoading] = useState<boolean>(false);
  const [selectedPrinter, setSelectedPrinter] = useState<Printer | null>(null);
  const [selectedSportsFacility, setSelectedSportsFacility] = useState<SportsFacility | null>(null);
  const [currentMapType, setCurrentMapType] = useState<'light' | 'dark' | google.maps.MapTypeId>('light'); // Track map type for styling
  const safeInitialRegion = useMemo(
    () => (isValidInitialRegion(initialRegion) ? initialRegion : DEFAULT_REGION),
    [initialRegion]
  );
  
  // Get user location for directions
  const { coords: userLocation } = useLocation();
  
  // Add logging wrapper for setSelectedPlaceId
  const setSelectedPlaceIdWithLogging = React.useCallback((placeId: string | null) => {
    console.log('[InteractiveMap] setSelectedPlaceId called with:', placeId);
    setSelectedPlaceId(placeId);
    if (placeId) {
      setIsPlaceLoading(true); // Start loading when a place is selected
    } else {
      setIsPlaceLoading(false); // Stop loading when cleared
    }
  }, []);
  
  // Log when selectedPlaceId changes
  useEffect(() => {
    console.log('[InteractiveMap] selectedPlaceId changed to:', selectedPlaceId);
  }, [selectedPlaceId]);

  const { mapFilters, setMapFilters } = useMapFilters(
    externalMapFilters,
    onMapFiltersChange
  );

  // Determine if landmarks should be shown based on filters
  const shouldShowLandmarks = mapFilters.important && showLandmarks;
  const shouldShowPrinters = mapFilters.printers;
  const shouldShowSports = mapFilters.sports;

  const selectedPrinterId =
    selectedMapItem?.type === 'printer'
      ? selectedMapItem.printer.id
      : selectedPrinter?.id ?? null;
  const selectedSportsFacilityId =
    selectedMapItem?.type === 'sports'
      ? selectedMapItem.facility.id
      : selectedSportsFacility?.id ?? null;
  const selectedBusStopId =
    selectedMapItem?.type === 'place' && selectedMapItem.place.type === 'bus-stop'
      ? selectedMapItem.place.stopId || selectedMapItem.place.name
      : null;

  const connectorOrigin = React.useMemo<LatLng | undefined>(() => {
    if (origin) return origin;
    if (showUserLocation && userLocation) {
      return { lat: userLocation.latitude, lng: userLocation.longitude };
    }
    return undefined;
  }, [origin, showUserLocation, userLocation]);

  const connectorDestination = React.useMemo<LatLng | undefined>(() => {
    if (destination) return destination;
    if (!selectedMapItem) return undefined;
    if (selectedMapItem.type === 'place') {
      return {
        lat: selectedMapItem.place.coordinates.latitude,
        lng: selectedMapItem.place.coordinates.longitude,
      };
    }
    if (selectedMapItem.type === 'printer') {
      return selectedMapItem.printer.coordinates;
    }
    if (selectedMapItem.type === 'sports') {
      return selectedMapItem.facility.coordinates;
    }
    if (selectedMapItem.type === 'canteen') {
      return selectedMapItem.canteen.coords;
    }
    return undefined;
  }, [destination, selectedMapItem]);

  // Determine which bus route is selected from filters (radio button selection)
  const selectedFilterRoute = React.useMemo(() => {
    const routeKeys = Object.keys(mapFilters).filter(
      (key) => key.startsWith('bus-route-') && mapFilters[key]
    );
    if (routeKeys.length > 0) {
      return routeKeys[0].replace('bus-route-', '').toUpperCase() as RouteCode;
    }
    return null;
  }, [mapFilters]);

  // Create a single source of truth for the active route
  // Priority: selectedFilterRoute (from filter panel) > activeRoute (from nearest stops)
  // But when activeRoute changes from outside, update the filter to match
  const effectiveActiveRoute = selectedFilterRoute || activeRoute;

  // Sync filter panel when activeRoute changes from "nearest stops"
  // and notify the parent when a filter route is selected
  useActiveRouteSync({
    activeRoute,
    mapFilters,
    setMapFilters,
    selectedFilterRoute,
    onActiveRouteChange,
  });

  // Determine if bus stops should be shown based on filters
  // Show bus stops if:
  // 1. effectiveActiveRoute is set (from either filter or nearest stops)
  // 2. "bus-stops" radio is selected
  // 3. visibleBusStops is provided (for internal route display)
  const shouldShowBusStops = effectiveActiveRoute
    ? true
    : (mapFilters['bus-stops'] && showBusStops) || (visibleBusStops && visibleBusStops.length > 0);

  const { mapRef, isMapCreated } = useGoogleMapsInit(
    mapContainerRef,
    safeInitialRegion,
    !!routePolyline // Don't pan/zoom if we have a route polyline
  );

  useEffect(() => {
    if (!forceResetCenter || !mapRef.current || !isMapCreated) return;
    if (routePolyline || internalRoutePolylines) return;
    mapRef.current.setCenter({
      lat: safeInitialRegion.latitude,
      lng: safeInitialRegion.longitude,
    });
    mapRef.current.setZoom(16);
  }, [
    forceResetCenter,
    isMapCreated,
    mapRef,
    routePolyline,
    internalRoutePolylines,
    safeInitialRegion,
  ]);

  const handleBusStopSelected = React.useCallback(
    (stop: BusStop) => {
      if (!enablePlaceDetails) return;
      const stopName = stop.ShortName || (stop as any).caption || stop.name;
      onMapItemSelect?.({
        type: 'place',
        place: {
          name: stopName,
          address: undefined,
          coordinates: { latitude: stop.latitude, longitude: stop.longitude },
          stopId: stop.name,
          type: 'bus-stop',
        },
      });
    },
    [enablePlaceDetails, onMapItemSelect]
  );

  // Fetch active buses for the selected route (use effectiveActiveRoute)
  const { data: activeBusesData } = useActiveBuses(
    effectiveActiveRoute as RouteCode,
    !!effectiveActiveRoute
  );
  const activeBuses = activeBusesData?.ActiveBusResult?.activebus || [];

  // Get route color from API or use fallback
  const routeColor = useRouteColor(effectiveActiveRoute);

  // Fetch bus and stop data for filtered routes
  const { busDataByRoute, stopDataByRoute } =
    useFilteredRouteData(mapFilters);

  useMapMarkers({
    mapRef,
    origin,
    destination,
    waypoints,
    onMarkerPress,
    activeRoute: effectiveActiveRoute,
  }); // Hide origin/waypoint markers when route selected
  
  // Render internal route polylines if available, otherwise render Google Maps route
  // Always call all hooks to maintain hook order (Rules of Hooks)
  useInternalRoutePolyline(mapRef, internalRoutePolylines);
  useMapPolyline(
    mapRef,
    internalRoutePolylines ? undefined : routePolyline,
    internalRoutePolylines ? undefined : routeSteps
  );
  useConnectorLines(
    mapRef,
    connectorOrigin,
    connectorDestination,
    routePolyline,
    routeSteps,
    internalRoutePolylines,
    showRouteConnectors
  ); // Draw dotted lines from user to route start and route end to destination
  
  useNUSCampusHighlight(mapRef, isMapCreated, showD1Route, mapFilters.academic || false, mapFilters.residences || false);
  useBusMarkers(mapRef, isMapCreated, activeBuses, routeColor, effectiveActiveRoute);
  // Don't render full route checkpoints when showing internal route polylines (which shows only the segment)
  useRouteCheckpoints(mapRef, internalRoutePolylines ? null : effectiveActiveRoute, routeColor);
  // Only show filtered bus routes if a filter route is selected (not when "Bus Stops" is selected)
  useFilteredBusRoutes(
    mapRef,
    selectedFilterRoute
      ? { [`bus-route-${selectedFilterRoute.toLowerCase()}`]: true }
      : {},
    busDataByRoute,
    stopDataByRoute
  );
  useLandmarkMarkers(
    mapRef,
    isMapCreated && shouldShowLandmarks,
    effectiveActiveRoute,
    setSelectedPlaceIdWithLogging // Pass the callback to show Place UI Kit
  ); // Control landmarks with filter
  usePrinterMarkers(
    mapRef,
    isMapCreated && shouldShowPrinters,
    effectiveActiveRoute,
    setSelectedPrinter,
    selectedPrinterId
  ); // Control printers with filter
  useSportsFacilityMarkers(
    mapRef,
    isMapCreated && shouldShowSports,
    effectiveActiveRoute,
    setSelectedSportsFacility,
    selectedSportsFacilityId
  ); // Control sports facilities with filter
  useBusStopMarkers(
    mapRef,
    isMapCreated,
    shouldShowBusStops,
    effectiveActiveRoute,
    routeColor,
    visibleBusStopsColor,
    visibleBusStops,
    handleBusStopSelected,
    selectedBusStopId
  ); // Control bus stops with filter, but always show when route selected
  useUserLocationMarker(mapRef, isMapCreated); // Add user location with directional arrow
  useDestinationMarker(mapRef, isMapCreated, destination, effectiveActiveRoute); // Add destination pin marker (hidden when route selected)
  usePlaceDetailsClick(mapRef, isMapCreated, setSelectedPlaceIdWithLogging, enablePlaceDetails, isPlaceLoading); // Handle place clicks with debouncing and abort control
  usePOIVisibilityControl(mapRef, isMapCreated); // Dynamically show/hide Google Maps POIs based on zoom
  useTiltControl(mapRef, isMapCreated); // Control 45-degree tilt in satellite/hybrid view based on zoom level

  const handleMapTypeChange = useMapTypeChange(mapRef, setCurrentMapType);

  // Pass map type change handler to parent when map is ready
  React.useEffect(() => {
    if (isMapCreated && onMapTypeChangeReady) {
      onMapTypeChangeReady(handleMapTypeChange);
    }
  }, [isMapCreated, onMapTypeChangeReady, handleMapTypeChange]);

  return (
    <div
      style={{ position: 'relative', width: '100%', height: '100%', ...style }}
    >
      {!isMapCreated && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#E8EAF6',
          }}
        >
          <span
            style={{
              fontSize: '16px',
              color: '#274F9C',
              fontWeight: '500',
            }}
          >
            Loading Map...
          </span>
        </div>
      )}
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: '100%',
          minHeight: '400px',
          backgroundColor: '#E8EAF6',
          filter: 'contrast(1.05) saturate(1.1)', // Slight enhancement to campus area
        }}
        className="google-map-container"
      />
      <style>{`
        .google-map-container .gm-style > div:first-child {
          filter: blur(0px) !important;
        }
        .google-map-container .gm-style img[src^="data:image/svg"] {
          overflow: visible !important;
        }
        .google-map-container .gm-style > div > div > div > div {
          overflall default Google Maps controls */
        .google-map-container .gmnoprint,
        .google-map-container .gm-bundled-control,
        .google-map-container .gm-control-active,
        .google-map-container button[draggable="false"],
        .google-map-container div[role="button"],
        .google-map-container .gm-svpc,
        .google-map-container .gm-style-mtc,
        .google-map-container button[aria-label*="Rotate"],
        .google-map-container button[aria-label*="Tilt"],
        .google-map-container button[aria-label*="Zoom"],
        .google-map-container button[aria-label*="compass"] {
          display: none !important;
        }
        /* Specifically target bottom-right controls container */
        .google-map-container .gm-style > div:not([class]) > div:last-child
        }
        .google-map-container .gm-control-active {
          display: none !important;
        }
      `}</style>
      {/* Always show controls, not just when map is loaded */}
      {showMapControls && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '20px',
            zIndex: 9999,
          }}
        >
          <MapTypeSelector
            onMapTypeChange={handleMapTypeChange}
            onFilterChange={(filters) => {
              console.log('Filter changes:', filters);
              setMapFilters(filters);
            }}
            filters={mapFilters}
          />
        </div>
      )}

      {/* Loading Placeholder */}
      {selectedPlaceId && isPlaceLoading && (
        <PlaceLoadingPlaceholder currentMapType={currentMapType} />
      )}

      {/* Place Details Compact Element */}
      {enablePlaceDetails && selectedPlaceId && isMapCreated && (
        <PlaceDetailsPanel
          selectedPlaceId={selectedPlaceId}
          isPlaceLoading={isPlaceLoading}
          currentMapType={currentMapType}
          userLocation={userLocation}
          onClose={() => setSelectedPlaceIdWithLogging(null)}
          onLoadingChange={setIsPlaceLoading}
        />
      )}

      {/* Printer Details Modal */}
      {selectedPrinter && (
        <PrinterDetailsCard
          selectedPrinter={selectedPrinter}
          currentMapType={currentMapType}
          onClose={() => setSelectedPrinter(null)}
        />
      )}

      {/* Sports Facility Details Modal */}
      {selectedSportsFacility && (
        <SportsFacilityDetailsCard
          selectedSportsFacility={selectedSportsFacility}
          currentMapType={currentMapType}
          onClose={() => setSelectedSportsFacility(null)}
        />
      )}
    </div>
  );
};
