import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { usePathname } from 'expo-router';
import { Info } from 'phosphor-react-native';
import React from 'react';
import { Animated, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Frame } from '@/components/frame';
import {
  InteractiveMap,
  type MapSelection,
} from '@/components/interactive-map';
import { MapTypeSelector } from '@/components/map-type-selector';
import { SportsAndPrintersBubbles } from '@/components/sports-printers-bubbles';
import { FocusAwareStatusBar, Pressable, Text, View } from '@/components/ui';
import { LocationIcon } from '@/components/ui/icons/location-icons';
import { useLocation } from '@/lib/hooks/use-location';
import { storage } from '@/lib/storage';

import { BottomSheetContent } from './components/bottom-sheet-content';
import { InfoDialog } from './components/info-dialog';
import { useDragHandlers } from './hooks/use-drag-handlers';

// From this width the sheet becomes a floating side panel over the map.
const WIDE_LAYOUT_MIN_WIDTH = 768;
const SIDE_PANEL_WIDTH = 400;
const SIDE_PANEL_MARGIN = 16;

const ActionButtons = () => {
  return null; // MapTypeSelector is now rendered in InteractiveMap component
};

/* eslint-disable max-lines-per-function */
export default function TransitPage() {
  // Initialize location permissions on mount and get location state
  const { error: locationError, loading: locationLoading } = useLocation();

  // Only show error if location is no longer loading AND there's an error
  // This prevents showing "unavailable" during the short initialization period
  const shouldShowLocationError = !locationLoading && !!locationError;

  const [isInfoOpen, setIsInfoOpen] = React.useState(false);
  const pathname = usePathname();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const isWideLayout = windowWidth >= WIDE_LAYOUT_MIN_WIDTH;
  const [isLocationNoticeDismissed, setIsLocationNoticeDismissed] =
    React.useState(false);
  const [activeTab, setActiveTab] = React.useState<string>('CLB');
  const [selectedRoute, setSelectedRoute] = React.useState<string | null>(null);
  const [mapSelection, setMapSelection] = React.useState<MapSelection | null>(
    null
  );

  // Track previous state for toggling route selection
  const [previousState, setPreviousState] = React.useState<{
    selectedRoute: string | null;
    activeTab: string;
    mapFilters: Record<string, boolean>;
  } | null>(null);

  const [mapFilters, setMapFilters] = React.useState<Record<string, boolean>>(
    () => {
      const defaultFilters = {
        important: true,
        academic: false,
        residences: false,
        'bus-stops': true,
        'bus-route-d2': false,
        printers: false,
        sports: false,
        canteens: false,
      };

      // Load from storage (works on both web and native)
      try {
        const stored = storage.getString('map-filters');
        if (stored) {
          const parsed = JSON.parse(stored);
          // Always override academic to be false on initial load
          return { ...parsed, academic: false };
        }
      } catch (error) {
        console.error('Error loading map filters:', error);
      }
      return defaultFilters;
    }
  );

  const {
    isCollapsed,
    isSearchMode,
    isSearchModeExiting,
    containerHeight,
    handleDrag,
    handleDragMove,
    handleDragEnd,
    handleTap,
    handleExpandSheet,
    handleEnterSearchMode,
    handleExitSearchMode,
    handleDragStart,
    handleDragMoveWrapper,
    handleDragEndWrapper,
    animatedStyle,
    backdropOpacity,
    heightAnimation,
    keyboardHeight,
    MIN_HEIGHT,
    MAX_HEIGHT,
    resetToDefault,
  } = useDragHandlers();

  const handleRouteToggle = React.useCallback(
    (routeName: string) => {
      // If clicking the same route that's already selected, restore previous state
      if (selectedRoute === routeName && previousState) {
        setSelectedRoute(previousState.selectedRoute);
        setActiveTab(previousState.activeTab);
        setMapFilters(previousState.mapFilters);
        setPreviousState(null);
        // Also sync the map filters back to storage
        storage.set('map-filters', JSON.stringify(previousState.mapFilters));
      } else if (selectedRoute === routeName) {
        // If no previous state exists, just deselect
        setSelectedRoute(null);
      } else if (selectedRoute === null) {
        // Only save previous state when no route is currently selected
        // This keeps the state frozen until the selected route is toggled off
        setPreviousState({
          selectedRoute,
          activeTab,
          mapFilters: JSON.parse(JSON.stringify(mapFilters)), // Deep copy to prevent mutation
        });
        setSelectedRoute(routeName);
      } else {
        // If a route is already selected and user clicks a different route, just change the selection
        // without updating previousState (keeping it frozen)
        setSelectedRoute(routeName);
      }
    },
    [selectedRoute, previousState, activeTab, mapFilters]
  );

  const handleRouteClick = (routeName: string) => {
    handleRouteToggle(routeName);
  };

  React.useEffect(() => {
    if (mapSelection) {
      setMapSelection(null);
    }
  }, [activeTab]);

  useFocusEffect(
    React.useCallback(() => {
      resetToDefault();
      return () => {
        setMapSelection(null);
      };
    }, [resetToDefault])
  );

  // Track if component has mounted to avoid flickering on initial focus changes
  const isMountedRef = React.useRef(false);
  React.useEffect(() => {
    isMountedRef.current = true;
  }, []);

  // Store the map type change handler from InteractiveMap
  const mapTypeChangeHandlerRef = React.useRef<
    ((mapType: 'standard' | 'satellite' | 'hybrid' | 'terrain') => void) | null
  >(null);

  const handleMapTypeChange = (
    mapType:
      | 'standard'
      | 'satellite'
      | 'hybrid'
      | 'terrain'
      | 'dark'
      | 'light'
      | any
  ) => {
    if (mapTypeChangeHandlerRef.current) {
      // On native, pass through standard/satellite/hybrid/terrain types
      // The interactive-map native version will handle these
      if (['standard', 'satellite', 'hybrid', 'terrain'].includes(mapType)) {
        mapTypeChangeHandlerRef.current(mapType);
      }
    }
  };

  const handleFilterChange = (filters: Record<string, boolean>) => {
    const mergedFilters = { ...mapFilters, ...filters };
    console.log('Filter changes:', mergedFilters);

    // Check if a bus route was selected/deselected in the filter panel
    const busRouteFilters = [
      'bus-route-a1',
      'bus-route-a2',
      'bus-route-d1',
      'bus-route-d2',
      'bus-route-k',
      'bus-route-r1',
      'bus-route-r2',
      'bus-route-p',
    ];

    let newSelectedRoute: string | null = null;
    for (const routeFilter of busRouteFilters) {
      if (mergedFilters[routeFilter]) {
        // Extract route name from filter id (e.g., 'bus-route-d1' -> 'D1')
        newSelectedRoute = routeFilter.replace('bus-route-', '').toUpperCase();
        break;
      }
    }

    // If the selected route from filters is different from current selectedRoute,
    // use the toggle logic to update state and save previous state
    let isRestoringPreviousState = false;
    if (newSelectedRoute !== selectedRoute) {
      // Save previous state before changing selection, but only if no route is currently selected
      if (newSelectedRoute && !selectedRoute) {
        // Selecting a new route from filter panel - only save state if none is currently selected
        setPreviousState({
          selectedRoute,
          activeTab,
          mapFilters: JSON.parse(JSON.stringify(mapFilters)), // Deep copy to prevent mutation
        });
      } else if (!newSelectedRoute && selectedRoute) {
        // Deselecting route from filter panel - restore to previous state if available
        if (previousState) {
          setActiveTab(previousState.activeTab);
          setMapFilters(previousState.mapFilters);
          storage.set('map-filters', JSON.stringify(previousState.mapFilters));
          setPreviousState(null);
          isRestoringPreviousState = true;
        }
      }
      // If a route is already selected and user selects a different route via filter,
      // just change the selection without updating previousState (keeping it frozen)

      setSelectedRoute(newSelectedRoute);
    }

    // Only update mapFilters if we're not restoring from previousState
    if (!isRestoringPreviousState) {
      setMapFilters(mergedFilters);
      storage.set('map-filters', JSON.stringify(mergedFilters));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F9F9F9' }}>
      <FocusAwareStatusBar />

      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100%',
        }}
      >
        {/* The map works without location: it falls back to the campus view. */}
        <InteractiveMap
          style={{ width: '100%', height: '100%' }}
          showD1Route={selectedRoute === 'D1'}
          activeRoute={(selectedRoute?.toUpperCase() ?? null) as any}
          onActiveRouteChange={(route: any) => setSelectedRoute(route)}
          showBusStops={true}
          showLandmarks={true}
          showMapControls={false}
          mapFilters={mapFilters}
          onMapFiltersChange={handleFilterChange}
          onMapItemSelect={(selection: MapSelection | null) => {
            if (selection && isCollapsed) {
              resetToDefault();
            }
            setMapSelection(selection);
          }}
          selectedMapItem={mapSelection}
          onMapTypeChangeReady={(
            handler: (
              mapType: 'standard' | 'satellite' | 'hybrid' | 'terrain'
            ) => void
          ) => {
            mapTypeChangeHandlerRef.current = handler;
          }}
        />
      </View>

      <ActionButtons />

      {/* Backdrop/Shading - animated opacity for smooth transition */}
      {/* The side panel on wide screens leaves the map visible, so no backdrop there */}
      {!isWideLayout && (
        <Animated.View
          style={{
            position: 'absolute' as any,
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            opacity: backdropOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Sports and Printers Toggle Bubbles */}
      <SportsAndPrintersBubbles
        filters={mapFilters}
        onFilterChange={handleFilterChange}
        heightAnimation={heightAnimation}
        MIN_HEIGHT={MIN_HEIGHT}
        MAX_HEIGHT={MAX_HEIGHT}
        bottomOffset={isWideLayout ? SIDE_PANEL_MARGIN : 0}
        left={isWideLayout ? SIDE_PANEL_MARGIN : 8}
      />

      <Animated.View
        style={[
          {
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            backgroundColor: '#F9FAFB',
            paddingHorizontal: 20,
            paddingBottom: 20 + keyboardHeight,
            paddingTop: 4,
            boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.1)',
            marginTop: 'auto',
            position: 'relative',
            zIndex: 10001,
          },
          isWideLayout && {
            position: 'absolute',
            left: SIDE_PANEL_MARGIN,
            bottom: SIDE_PANEL_MARGIN,
            width: SIDE_PANEL_WIDTH,
            marginTop: 0,
            borderRadius: 16,
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
            // Keep content inside the card on short windows.
            overflow: 'hidden',
          },
          animatedStyle,
        ]}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMoveWrapper}
        onTouchEnd={handleDragEndWrapper}
      >
        <View className="mb-3 items-center">
          <Frame
            onDrag={handleDrag}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            onTap={handleTap}
          />
        </View>

        <BottomSheetContent
          isCollapsed={isCollapsed}
          isSearchMode={isSearchMode}
          isSearchModeExiting={isSearchModeExiting}
          mapSelection={mapSelection}
          onCloseSelection={() => setMapSelection(null)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onExpandSheet={handleExpandSheet}
          onSearchPress={handleEnterSearchMode}
          onCancelSearch={handleExitSearchMode}
          selectedRoute={selectedRoute}
          onRouteClick={handleRouteClick}
        />
      </Animated.View>

      {shouldShowLocationError && !isLocationNoticeDismissed && (
        <View
          style={{
            position: 'absolute' as any,
            top: insets.top + 12,
            left: 0,
            right: 0,
            alignItems: 'center',
            zIndex: 90,
            pointerEvents: 'box-none',
          }}
        >
          <Pressable
            onPress={() => setIsLocationNoticeDismissed(true)}
            accessibilityRole="button"
            accessibilityLabel="Location is off. Tap to hide this notice."
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 999,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              boxShadow: '0 1px 4px rgba(0, 0, 0, 0.15)',
            }}
          >
            <LocationIcon width={14} height={14} fill="#6B7280" />
            <Text style={{ fontSize: 13, color: '#374151' }}>
              Location off
            </Text>
          </Pressable>
        </View>
      )}

      {isInfoOpen && <InfoDialog onClose={() => setIsInfoOpen(false)} />}

      {/* Map controls - always visible like bottom panel */}
      <View
        style={{
          position: 'absolute' as any,
          top: insets.top + 8,
          right: 20,
          zIndex: 80,
        }}
      >
        <MapTypeSelector
          onMapTypeChange={handleMapTypeChange}
          onFilterChange={handleFilterChange}
          filters={mapFilters}
        />
      </View>
      <View
        style={{
          position: 'absolute' as any,
          top: insets.top + 2,
          left: 20,
          zIndex: 10000,
        }}
      >
        <Pressable
          onPress={() => setIsInfoOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Info"
          style={{
            padding: 6,
          }}
        >
          <Info size={22} color="rgba(0, 0, 0, 0.4)" />
        </Pressable>
      </View>
    </View>
  );
}
