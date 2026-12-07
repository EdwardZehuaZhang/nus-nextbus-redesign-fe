import type { useRouter } from 'expo-router';
import { Animated } from 'react-native';

import type { Route } from '@/api';
import { ActionButton, View } from '@/components/ui';
import type { InternalBusRoute } from '@/lib/route-finding';

import type { SearchSheet } from '../hooks/use-search-sheet';
import type { RouteIssue, SetState } from '../types';
import type { getRouteIssueContent } from '../utils/route-issues';
import { GoogleRouteSteps } from './google-route-steps';
import { BookmarkIcon } from './icons';
import { InternalRouteSteps } from './internal-route-steps';
import { JourneyHeader } from './journey-header';
import { RouteErrorCard } from './route-error-card';
import { RouteLoadingState } from './route-loading-state';

export function JourneyDetails({
  sheet,
  router,
  routes,
  isLoadingRoutes,
  isLoadingInternalRoutes,
  bestInternalRoute,
  routeError,
  routeIssueContent,
  showInternal,
  hasIntermediateStops,
  originName,
  currentDestination,
  showArrivalTimeDropdown,
  setShowArrivalTimeDropdown,
  selectedArrivalTime,
  setSelectedArrivalTime,
  showIntermediateStops,
  setShowIntermediateStops,
  expandedSteps,
  setExpandedSteps,
  favorited,
  handleSaveFavorite,
}: {
  sheet: SearchSheet;
  router: ReturnType<typeof useRouter>;
  routes: Route[];
  isLoadingRoutes: boolean;
  isLoadingInternalRoutes: boolean;
  bestInternalRoute: InternalBusRoute | null;
  routeError: RouteIssue | null;
  routeIssueContent: ReturnType<typeof getRouteIssueContent>;
  showInternal: boolean;
  hasIntermediateStops: boolean;
  originName: string;
  currentDestination: string;
  showArrivalTimeDropdown: boolean;
  setShowArrivalTimeDropdown: SetState<boolean>;
  selectedArrivalTime: Date | null;
  setSelectedArrivalTime: SetState<Date | null>;
  showIntermediateStops: boolean;
  setShowIntermediateStops: SetState<boolean>;
  expandedSteps: Record<number, boolean>;
  setExpandedSteps: SetState<Record<number, boolean>>;
  favorited: boolean;
  handleSaveFavorite: () => void;
}) {
  const { searchPanelAnimation } = sheet;

  return (
    <Animated.View
      style={{
        opacity: searchPanelAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0],
        }),
      }}
    >
      {/* Journey Time Header */}
      <JourneyHeader
        isLoadingRoutes={isLoadingRoutes}
        isLoadingInternalRoutes={isLoadingInternalRoutes}
        bestInternalRoute={bestInternalRoute}
        routes={routes}
        routeError={routeError}
        showArrivalTimeDropdown={showArrivalTimeDropdown}
        setShowArrivalTimeDropdown={setShowArrivalTimeDropdown}
        selectedArrivalTime={selectedArrivalTime}
        setSelectedArrivalTime={setSelectedArrivalTime}
        router={router}
      />

      {/* Journey Steps */}
      <View style={{ marginBottom: 16 }}>
        {/* Loading/Error States */}
        {(isLoadingRoutes || isLoadingInternalRoutes) ? (
          <RouteLoadingState originName={originName} currentDestination={currentDestination} />
        ) : routeError && !bestInternalRoute ? (
          <RouteErrorCard routeIssueContent={routeIssueContent} />
        ) : null}

        {/* Show Internal Route if it's faster, otherwise show Google Maps route */}
        {!isLoadingRoutes && !isLoadingInternalRoutes && showInternal && bestInternalRoute ? (
          // DISPLAY INTERNAL BUS ROUTE - Using same format as Google Maps
          <InternalRouteSteps
            bestInternalRoute={bestInternalRoute}
            originName={originName}
            currentDestination={currentDestination}
            showIntermediateStops={showIntermediateStops}
            setShowIntermediateStops={setShowIntermediateStops}
          />
        ) : !isLoadingRoutes && !routeError && routes.length > 0 && routes[0].legs && (hasIntermediateStops || !isLoadingInternalRoutes) ? (
          // DISPLAY GOOGLE MAPS ROUTE (original code)
          <GoogleRouteSteps
            routes={routes}
            isLoadingRoutes={isLoadingRoutes}
            routeError={routeError}
            originName={originName}
            currentDestination={currentDestination}
            expandedSteps={expandedSteps}
            setExpandedSteps={setExpandedSteps}
          />
        ) : null}
      </View>

      {/* Action Buttons Row */}
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          alignSelf: 'stretch',
          maxWidth: '50%',
        }}
      >
        {/* Save as Favorite Button */}
        <ActionButton
          label={favorited ? 'Unsave' : 'Save'}
          onPress={handleSaveFavorite}
          variant="secondary"
          icon={<BookmarkIcon fill={favorited ? '#FFFFFF' : '#000000'} />}
          colors={{
            background: favorited ? '#6B7280' : '#FFFFFF',
            border: favorited ? '#6B7280' : '#E5E5E5',
            text: favorited ? '#FFFFFF' : '#211F26',
          }}
        />

      </View>
    </Animated.View>
  );
}
