import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { TouchableWithoutFeedback } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type Route } from '@/api';
import { FocusAwareStatusBar, View } from '@/components/ui';
import { useLocation } from '@/lib/hooks/use-location';

import { BottomSheet } from './components/bottom-sheet';
import { JourneyDetails } from './components/journey-details';
import { LocationInputCard } from './components/location-input-card';
import { NavigationMap } from './components/navigation-map';
import { SearchPanel } from './components/search-panel';
import { useDismissArrivalDropdownOnOutsideClick } from './hooks/use-arrival-time-dropdown';
import { useInternalRoute } from './hooks/use-internal-route';
import { useInternalRoutePolylines } from './hooks/use-internal-route-polylines';
import {
  useLeaveReminderSync,
  useRestoreLeaveReminder,
} from './hooks/use-leave-reminder';
import { useLocationSelection } from './hooks/use-location-selection';
import { useLocations } from './hooks/use-locations';
import {
  useInitUserLocation,
  useNavigationEndpoints,
} from './hooks/use-navigation-endpoints';
import {
  useDeferredDataFetch,
  useResetCenterOnFocus,
} from './hooks/use-navigation-lifecycle';
import { useRouteDisplay } from './hooks/use-route-display';
import { useRouteFavorite } from './hooks/use-route-favorite';
import { useRouteFetching } from './hooks/use-route-fetching';
import { useRouteWithStops } from './hooks/use-route-with-stops';
import {
  useRecentSearchesLoader,
  useSearchPanelAnimation,
  useSearchSheet,
} from './hooks/use-search-sheet';
import type { LatLngCoords, LatLngPair, RouteIssue } from './types';
import { resolveDestinationCoordinates } from './utils/destination';
import { getRouteIssueContent } from './utils/route-issues';

export default function NavigationPage() {

  const router = useRouter();
  const { destination, to, userLat, userLng, customOrigin, customOriginLat, customOriginLng, destinationLat, destinationLng, destinationAddress, stops } = useLocalSearchParams();
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [routeExpanded, setRouteExpanded] = useState(false);
  const [forceResetCenter, setForceResetCenter] = useState(true);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(true);
  const [routeError, setRouteError] = useState<RouteIssue | null>(null);

  const [userLocation, setUserLocation] = useState<LatLngCoords | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<LatLngPair | null>(null);
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({});
  const [showIntermediateStops, setShowIntermediateStops] = useState(false);
  const [shouldFetchData, setShouldFetchData] = useState(false);
  const routeIssueContent = useMemo(() => getRouteIssueContent(routeError), [routeError]);

  // OPTIMIZATION: Defer data fetching to after page renders
  // This ensures the page slides in instantly without blocking on API calls
  useDeferredDataFetch(setIsNavigationReady, setShouldFetchData);

  useResetCenterOnFocus(setForceResetCenter);

  // Arrival time selector state
  const [showArrivalTimeDropdown, setShowArrivalTimeDropdown] = useState(false);
  const [selectedArrivalTime, setSelectedArrivalTime] = useState<Date | null>(null);

  // Restore leave reminder state on mount (Option A persistence)
  useRestoreLeaveReminder(setReminderEnabled, setSelectedArrivalTime);

  // Search sheet: panel state, drag handlers, keyboard handling
  const sheet = useSearchSheet();
  const {
    panelState,
    setPanelState,
    searchText,
    setSearchText,
    setRecentSearches,
    searchMode,
    activeStopId,
    setActiveStopId,
    editingLocationId,
    editingOriginalText,
    searchPanelAnimation,
    resetEditingState,
    closeSearchPanel,
    startEditingLocation,
  } = sheet;

  // Use global location hook
  const { coords: globalUserLocation } = useLocation();

  const { currentDestination, originName, hasCustomOrigin, effectiveOrigin } = useNavigationEndpoints({
    destination,
    customOrigin,
    customOriginLat,
    customOriginLng,
    userLat,
    userLng,
    userLocation,
  });

  const {
    bestInternalRoute,
    isLoadingInternalRoutes,
    recommendInternal,
  } = useInternalRoute({
    effectiveOrigin,
    destinationCoords,
    routes,
    shouldFetchData,
    selectedArrivalTime,
  });

  // Close arrival time dropdown when clicking outside
  useDismissArrivalDropdownOnOutsideClick(showArrivalTimeDropdown, setShowArrivalTimeDropdown);

  useInitUserLocation({ globalUserLocation, userLocation, hasCustomOrigin, setUserLocation });

  // Animate search panel slide up/down based on panelState
  useSearchPanelAnimation(panelState, searchPanelAnimation, setPanelState);

  // Load recent searches on component mount
  useRecentSearchesLoader(setRecentSearches);

  const { favorited, handleSaveFavorite } = useRouteFavorite({
    originName,
    to,
    currentDestination,
  });

  const getDestinationCoordinates = (dest: string) =>
    resolveDestinationCoordinates(dest, destinationLat, destinationLng);

  // Fetch routes when destination changes
  useRouteFetching({
    shouldFetchData,
    currentDestination,
    effectiveOrigin,
    selectedArrivalTime,
    getDestinationCoordinates,
    setRoutes,
    setRouteError,
    setIsLoadingRoutes,
    setDestinationCoords,
  });

  // Generate internal route polylines when bestInternalRoute changes
  const internalRoutePolylines = useInternalRoutePolylines(bestInternalRoute);

  const {
    locations,
    setLocations,
    handleAddStop,
    handleRemoveLocation,
    handleMoveUp,
    handleMoveDown,
    revertEditingText,
    stopsKey,
    hasIntermediateStops,
    showControls,
    canAddStop,
  } = useLocations({
    stops,
    originName,
    currentDestination,
    isNavigationReady,
    router,
    editingLocationId,
    editingOriginalText,
    startEditingLocation,
    closeSearchPanel,
  });

  const { handleGooglePlacePress, handleLocationSelect } = useLocationSelection({
    router,
    searchMode,
    activeStopId,
    setActiveStopId,
    locations,
    setLocations,
    resetEditingState,
    setPanelState,
    setSearchText,
    userLocation,
    currentDestination,
    destination,
    destinationAddress,
    customOrigin,
    customOriginLat,
    customOriginLng,
    userLat,
    userLng,
  });

  // Recompute Google routing when intermediate stops are present
  useRouteWithStops({
    stopsKey,
    locations,
    effectiveOrigin,
    currentDestination,
    selectedArrivalTime,
    getDestinationCoordinates,
    setRoutes,
    setRouteError,
    setIsLoadingRoutes,
  });

  // Safe area insets for notch and home indicator
  const insets = useSafeAreaInsets();

  const {
    destinationMarkerCoords,
    memoizedInternalRoutePolylines,
    showInternal,
    visibleBusStops,
    stableRouteSteps,
    computedLeaveTime,
    routeSignature,
  } = useRouteDisplay({
    routes,
    destinationCoords,
    internalRoutePolylines,
    bestInternalRoute,
    recommendInternal,
    hasIntermediateStops,
    isLoadingRoutes,
    isLoadingInternalRoutes,
    selectedArrivalTime,
    effectiveOrigin,
    stopsKey,
  });

  useLeaveReminderSync({
    reminderEnabled,
    setReminderEnabled,
    selectedArrivalTime,
    computedLeaveTime,
    routeSignature,
    originName,
    currentDestination,
  });

  return (
    <View className="flex-1" style={{ backgroundColor: '#FAFAFA' }}>
      <FocusAwareStatusBar />

      {/* Map Background */}
      <View className="flex-1" style={{ overflow: 'visible' }}>
        <NavigationMap
          effectiveOrigin={effectiveOrigin}
          destinationMarkerCoords={destinationMarkerCoords}
          isLoadingRoutes={isLoadingRoutes}
          isLoadingInternalRoutes={isLoadingInternalRoutes}
          showInternal={showInternal}
          routes={routes}
          stableRouteSteps={stableRouteSteps}
          memoizedInternalRoutePolylines={memoizedInternalRoutePolylines}
          forceResetCenter={forceResetCenter}
          visibleBusStops={visibleBusStops}
        />

        {/* Location Input Card */}
        <LocationInputCard
          insets={insets}
          locations={locations}
          editingLocationId={editingLocationId}
          searchText={searchText}
          startEditingLocation={startEditingLocation}
          showControls={showControls}
          handleRemoveLocation={handleRemoveLocation}
          handleMoveUp={handleMoveUp}
          handleMoveDown={handleMoveDown}
          canAddStop={canAddStop}
          handleAddStop={handleAddStop}
        />

        {/* Backdrop/Shading - only appears when in search mode, tapping dismisses */}
        {(panelState === 'animating' || panelState === 'expanded' || panelState === 'closing') && (
          <TouchableWithoutFeedback onPress={closeSearchPanel}>
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                zIndex: 1,
              }}
            />
          </TouchableWithoutFeedback>
        )}

        {/* Journey Details Card */}
        <BottomSheet sheet={sheet} insets={insets}>
          {(panelState === 'animating' || panelState === 'expanded' || panelState === 'closing') ? (
            // SEARCH PANEL
            <SearchPanel
              sheet={sheet}
              userLocation={userLocation}
              setLocations={setLocations}
              revertEditingText={revertEditingText}
              handleLocationSelect={handleLocationSelect}
              handleGooglePlacePress={handleGooglePlacePress}
            />
          ) : (
            // JOURNEY DETAILS (original content)
            <JourneyDetails
              sheet={sheet}
              router={router}
              routes={routes}
              isLoadingRoutes={isLoadingRoutes}
              isLoadingInternalRoutes={isLoadingInternalRoutes}
              bestInternalRoute={bestInternalRoute}
              routeError={routeError}
              routeIssueContent={routeIssueContent}
              showInternal={showInternal}
              hasIntermediateStops={hasIntermediateStops}
              originName={originName}
              currentDestination={currentDestination}
              showArrivalTimeDropdown={showArrivalTimeDropdown}
              setShowArrivalTimeDropdown={setShowArrivalTimeDropdown}
              selectedArrivalTime={selectedArrivalTime}
              setSelectedArrivalTime={setSelectedArrivalTime}
              showIntermediateStops={showIntermediateStops}
              setShowIntermediateStops={setShowIntermediateStops}
              expandedSteps={expandedSteps}
              setExpandedSteps={setExpandedSteps}
              favorited={favorited}
              handleSaveFavorite={handleSaveFavorite}
            />
          )}
        </BottomSheet>
      </View>
    </View>
  );
}
