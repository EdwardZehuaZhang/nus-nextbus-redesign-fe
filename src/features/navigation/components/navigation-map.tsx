import type { Route, RouteStep } from '@/api';
import { InteractiveMap } from '@/components/interactive-map';
import { Text, View } from '@/components/ui';

import { DISABLE_MAP_ENTIRELY } from '../constants';
import type { InternalRoutePolylines, LatLngCoords, LatLngPair } from '../types';

export function NavigationMap({
  effectiveOrigin,
  destinationMarkerCoords,
  isLoadingRoutes,
  isLoadingInternalRoutes,
  showInternal,
  routes,
  stableRouteSteps,
  memoizedInternalRoutePolylines,
  forceResetCenter,
  visibleBusStops,
}: {
  effectiveOrigin: LatLngCoords | null;
  destinationMarkerCoords: LatLngPair | null;
  isLoadingRoutes: boolean;
  isLoadingInternalRoutes: boolean;
  showInternal: boolean;
  routes: Route[];
  stableRouteSteps: RouteStep[] | undefined;
  memoizedInternalRoutePolylines: InternalRoutePolylines | null;
  forceResetCenter: boolean;
  visibleBusStops: string[] | undefined;
}) {
  // Origin and destination values passed to the map
  const mapOriginProp = effectiveOrigin
    ? { lat: effectiveOrigin.latitude, lng: effectiveOrigin.longitude }
    : undefined;
  const mapDestinationProp = destinationMarkerCoords ?? undefined;

  return !DISABLE_MAP_ENTIRELY ? (
    <InteractiveMap
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}
      origin={mapOriginProp}
      showOriginMarker={false}
      routePolyline={!isLoadingRoutes && !isLoadingInternalRoutes && !showInternal ? routes[0]?.polyline?.encodedPolyline : undefined}
      routeSteps={stableRouteSteps}
      internalRoutePolylines={!isLoadingRoutes && !isLoadingInternalRoutes && showInternal ? memoizedInternalRoutePolylines : undefined}
      forceResetCenter={forceResetCenter}
      showLandmarks={false}
      showMapControls={false}
      activeRoute={null} // Don't show full route - only show the specific segment via internalRoutePolylines
      showBusStops={showInternal} // Show bus stops when displaying internal route
      visibleBusStops={visibleBusStops} // Only show stops on the internal route
      visibleBusStopsColor={memoizedInternalRoutePolylines?.busRouteColor}
      enablePlaceDetails={false} // Disable place details on navigation page
      destination={mapDestinationProp} // Show destination pin marker
      showRouteConnectors={true}
      mapFilters={{
        important: true,
        'bus-stops': false,
        academic: false,
        residences: false,
        'bus-route-a1': false,
        'bus-route-a2': false,
        'bus-route-d1': false,
        'bus-route-d2': false,
        'bus-route-k': false,
        'bus-route-l': false,
      }}
    />
  ) : (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#D0D0D0', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 10 }}>
        🔧 Map Disabled
      </Text>
      <Text style={{ fontSize: 13, color: '#666', textAlign: 'center', paddingHorizontal: 20 }}>
        InteractiveMap component is temporarily disabled for debugging
      </Text>
    </View>
  );
}
