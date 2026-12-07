/**
 * INTERACTIVE MAP COMPONENT - NATIVE (REACT NATIVE)
 * 
 * ============================================================================
 * FUNDAMENTAL PERFORMANCE & STABILITY ARCHITECTURE
 * ============================================================================
 * 
 * Problem Summary:
 * - Map was laggy during live bus tracking, especially with route filtering
 * - Frequent route toggles, filter changes, and bus location updates caused crashes
 * - Root cause: AIRGoogleMap (iOS) crashes on child reordering during native updates
 * 
 * Key Architectural Fixes (v2 - Fundamentals Overhaul):
 * 
 * 1. VIEWPORT WINDOWING (clusteredInputMarkers)
 *    - Filter bus stops by visible map bounds BEFORE clustering
 *    - Reduces Supercluster input from ~100 stops to ~20-30 visible stops
 *    - Improves clustering from O(n log n) on 100 to O(n log n) on 30 (~70% reduction)
 *    - Comment: "BOUNDS_PADDING = 0.02" in clusteredInputMarkers useMemo
 * 
 * 2. STABLE CHILD ORDERING (MapView children)
 *    - CRITICAL: All markers/polygons/polylines ALWAYS mounted (never conditionally render)
 *    - Visibility controlled via opacity=0 (for markers) or strokeWidth=0 (for polygons)
 *    - Prevents insertReactSubview crashes during route toggle or filter changes
 *    - Keys stable across renders (don't include dynamic props like colors in keys)
 *    - Order: polygons → polylines → printers/sports/canteens → bus stops → landmarks → live buses
 *    - Comment: Detailed ordering guide in MapView render section
 * 
 * 3. DEFERRED ROUTE UPDATES (deferredActiveRoute)
 *    - Batch route filter changes: effectiveActiveRoute → deferredActiveRoute with 0ms timeout
 *    - Allows React to batch multiple filter state updates before triggering re-renders
 *    - Prevents cascading re-renders that reorder map children
 * 
 * 4. GESTURE-AWARE POLLING (isGestureActiveRef)
 *    - handleRegionChange detects gesture start; pauses live bus polling during zoom/pan
 *    - 350ms debounce on effectiveZoomLevel prevents expensive label SVG regenerations
 *    - currentZoom updates immediately (for bounds filtering), effectiveZoomLevel deferred
 *    - Result: Smooth map interaction without jank from label recalculation
 * 
 * 5. CRASH-SAFE PATTERNS
 *    - ✅ Inline ternary: <Polygon strokeColor={show ? '#FF0000' : 'transparent'} strokeWidth={show ? 2 : 0} />
 *    - ❌ NEVER use: {show && <Polygon ... />} or IIFE rendering
 *    - Markers use opacity bounds (0 to hide, 1 to show) instead of conditional mounting
 * 
 * Performance Expectations (After Changes):
 * - Live bus tracking: Smooth 60 FPS during map pans
 * - Route toggle: No jank, no crashes (previously 30-50% frame drop)
 * - Route filter changes: Instant response, batched updates prevent UI stalls
 * - Label updates: Only recalculate on zoom bucket change, not every 20s bus update
 * 
 * Testing:
 * - Use React DevTools + Chrome debugger to monitor JS execution during interactions
 * - Enable "Show FPS" in React Native menu to verify frame stability
 * - Test route toggles rapidly; should remain responsive without crashes
 * 
 * ============================================================================
 */

import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';

import { useMapController } from './hooks/use-map-controller';
import { AcademicAreaLabelMarkers, ResidenceAreaLabelMarkers } from './markers/area-label-markers';
import { BusStopCircleMarkers, BusStopLabelMarkers } from './markers/bus-stop-markers';
import { CanteenMarkers, PrinterMarkers, SportsFacilityMarkers } from './markers/facility-markers';
import { LandmarkMarkers } from './markers/landmark-markers';
import { LiveBusMarkers } from './markers/live-bus-markers';
import { RoutePointMarkers } from './markers/route-point-markers';
import { AcademicPolygons } from './overlays/academic-polygons';
import { BusRoutePolylines } from './overlays/bus-route-polylines';
import { CampusOverlay } from './overlays/campus-overlay';
import { CompassButton } from './overlays/compass-button';
import { OffscreenLabels } from './overlays/offscreen-labels';
import { ResidencePolygons } from './overlays/residence-polygons';
import { RoutePolylines } from './overlays/route-polylines';
import type { InteractiveMapProps } from './types';

export type { MapPlaceSelection, MapSelection } from './types';

export const InteractiveMap = React.memo<InteractiveMapProps>((props) => {
  const {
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
  } = useMapController(props);

  return (
    <View style={[styles.container, style]}>
      {/* Off-screen SVG renderer for label images (bus stops + area labels) */}
      <OffscreenLabels
        busStopLabelProps={busStopLabelProps}
        labelZoom={labelZoom}
        labelFontSize={labelFontSize}
        labelStrokeWidth={labelStrokeWidth}
        handleLabelImageReady={handleLabelImageReady}
      />
      {/*
        ============================================================================
        CRITICAL: MapView Children Stable Ordering
        ============================================================================
        AIRGoogleMap (iOS) crashes if children are reordered frequently via 
        insertReactSubview:atIndex: errors. Maintain stable order:
        
        1. Boundary & overlay polygons (always rendered, visibility via color/width)
        2. Academic/residence polygons (always rendered, visibility via color/width)
        3. Bus route polylines (always rendered, visibility via strokeWidth)
        4. Transit segments (from directions, if any)
        5. Printer/sports/canteen markers (always rendered, visibility via opacity)
        6. Bus stop circles (always rendered, visibility via opacity)
        7. Bus stop labels (always rendered, visibility via opacity)
        8. Area labels (always rendered, visibility via opacity)
        9. Landmarks (always rendered, visibility via opacity)
        10. Origin/waypoint/destination markers
        11. Live bus markers (APPENDED AT END to minimize index shifts)
        
        Rules for stability:
        - Use inline ternary for color/width/opacity, NEVER conditional mount/unmount
        - Keep keys stable (don't include dynamic props like colors in keys)
        - Only property changes allowed, never element insertion/removal order changes
        - Use opacity=0 to hide, never remove from render
        
        If you need to conditionally show/hide components:
        ✅ GOOD:   <Polygon strokeColor={show ? '#FF0000' : 'transparent'} strokeWidth={show ? 2 : 0} />
        ❌ BAD:    {show && <Polygon ... />}  or  {(() => { return show && <Polygon /> })()}
        ============================================================================
      */}
      <MapView
        key={mapViewKey}
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        // On Android, use initialCamera with explicit zoom instead of initialRegion.
        // Android's Google Maps SDK uses zoom levels natively, and the delta-to-zoom
        // conversion in initialRegion is unreliable (often shows world view on mount).
        {...(Platform.OS === 'android'
          ? { initialCamera: safeInitialCamera }
          : { initialRegion: safeInitialRegion }
        )}
        showsUserLocation={Platform.OS === 'android'}
        userLocationAnnotationTitle="My Location"
        userLocationCalloutEnabled={false}
        userLocationUpdateInterval={1000}
        showsMyLocationButton={false}
        showsCompass={false}
        showsScale={false}
        zoomControlEnabled={false}
        mapType={externalMapType ?? internalMapType}
        moveOnMarkerPress={false}
        onRegionChangeComplete={handleRegionChangeDebounced}
        onMapReady={() => {
          setMapReady(true);
          // Safety: force camera position on Android after map is ready.
          // Even with initialCamera, Android may not apply it if the native
          // view layout isn't finalized. This ensures correct zoom/position.
          if (Platform.OS === 'android' && mapRef.current) {
            setTimeout(() => {
              const shouldApplyInitialCamera =
                !latestHasRouteDataRef.current && !hasFitToRoute.current;
              if (shouldApplyInitialCamera) {
                console.log('[MapReady] Applying initial camera override');
                mapRef.current?.animateCamera(safeInitialCamera, { duration: 0 });
              } else {
                console.log('[MapReady] Skipping initial camera override (route data present)');
              }
            }, 200);
          }
        }}
        onMapLoaded={() => {
          setMapReady(true);
        }}
        onMarkerPress={handleMapMarkerPress}
        onPoiClick={handlePoiClick}
        customMapStyle={customMapStyle}
        showsIndoors={currentZoom >= 17}
        showsTraffic={false}
        loadingEnabled={true}
        loadingIndicatorColor="#274F9C"
        loadingBackgroundColor="#ffffff"
      >
        <CampusOverlay />
        <AcademicPolygons shouldShowAcademic={shouldShowAcademic} />
        <ResidencePolygons shouldShowResidences={shouldShowResidences} />
        <PrinterMarkers
          effectiveZoomLevel={effectiveZoomLevel}
          currentZoom={currentZoom}
          selectedPrinterId={selectedPrinterId}
          shouldShowPrinters={shouldShowPrinters}
          handlePrinterPress={handlePrinterPress}
        />
        <SportsFacilityMarkers
          effectiveZoomLevel={effectiveZoomLevel}
          currentZoom={currentZoom}
          selectedSportsFacilityId={selectedSportsFacilityId}
          shouldShowSports={shouldShowSports}
          handleSportsFacilityPress={handleSportsFacilityPress}
        />
        <CanteenMarkers
          effectiveZoomLevel={effectiveZoomLevel}
          currentZoom={currentZoom}
          selectedCanteenId={selectedCanteenId}
          shouldShowCanteens={shouldShowCanteens}
          handleCanteenPress={handleCanteenPress}
        />
        {/* Cluster markers disabled - removed red circles with numbers per user request
        {shouldShowBusStops && currentZoom < 17 && clusteredMarkers
          .filter((m) => m.isCluster)
          .map((cluster) => (
            <Marker
              key={cluster.id}
              coordinate={{ latitude: cluster.latitude, longitude: cluster.longitude }}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges={false}
              opacity={shouldShowBusStops ? 1 : 0}
              zIndex={45}
            >
              <ClusterCircle count={cluster.clusterCount || 0} />
            </Marker>
          ))}
        */}

        <BusStopCircleMarkers
          allBusStops={allBusStops}
          shouldShowBusStops={shouldShowBusStops}
          currentZoom={currentZoom}
          isStopVisibleForActiveRoutes={isStopVisibleForActiveRoutes}
          shouldShowStop={shouldShowStop}
          getBusStopColor={getBusStopColor}
          handleBusStopPress={handleBusStopPress}
        />
        <BusStopLabelMarkers
          busStopLabelProps={busStopLabelProps}
          labelZoom={labelZoom}
          labelImages={labelImages}
          handleBusStopPress={handleBusStopPress}
        />
        <AcademicAreaLabelMarkers
          shouldShowAcademic={shouldShowAcademic}
          currentZoom={currentZoom}
          labelZoom={labelZoom}
          labelImages={labelImages}
        />
        <ResidenceAreaLabelMarkers
          shouldShowResidences={shouldShowResidences}
          currentZoom={currentZoom}
          labelZoom={labelZoom}
          labelImages={labelImages}
        />
        <LandmarkMarkers
          effectiveZoomLevel={effectiveZoomLevel}
          currentZoom={currentZoom}
          shouldShowLandmarks={shouldShowLandmarks}
          handleLandmarkPress={handleLandmarkPress}
        />
        <RoutePointMarkers
          userLocation={userLocation}
          origin={origin}
          showOriginMarker={showOriginMarker}
          waypoints={waypoints}
          destination={destination}
          handleOriginPress={handleOriginPress}
          handleWaypointPress={handleWaypointPress}
          handleDestinationPress={handleDestinationPress}
        />
        <RoutePolylines
          connectorSegments={connectorSegments}
          transitSegments={transitSegments}
          routeCoordinates={routeCoordinates}
        />
        {/* Live bus markers moved after polylines to minimize index shifts */}

        {/* Bus Route Polylines - normal visibility using filters/active route */}
        {/* OPTIMIZATION: Memoized component + pre-computed strokeColors + simplified coordinates */}
        <BusRoutePolylines
          allRoutesPrecomputed={allRoutesPrecomputed}
          effectiveActiveRoute={effectiveActiveRoute}
          activeBusRouteCodes={activeBusRouteCodes}
        />

        <LiveBusMarkers
          effectiveActiveRoute={effectiveActiveRoute}
          activeBuses={activeBuses}
          checkpoints={checkpoints}
          routeColor={routeColor}
          bearingCacheRef={bearingCacheRef}
        />
      </MapView>

      {isCompassVisible && (
        <CompassButton mapHeading={mapHeading} resetMapHeading={resetMapHeading} />
      )}

    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
});
