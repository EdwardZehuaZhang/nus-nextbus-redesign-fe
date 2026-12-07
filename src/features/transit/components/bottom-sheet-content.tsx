import React from 'react';

import { type MapSelection } from '@/components/interactive-map';
import { Pressable } from '@/components/ui';

import { FavoritesSection } from './favorites-section';
import { MapSelectionDetails } from './map-selection-details';
import { NearestStopsSection } from './nearest-stops-section';
import { SearchBar } from './search-bar';
import { SearchContent } from './search-content';

export const BottomSheetContent = React.memo(
  ({
    isCollapsed,
    isSearchMode,
    mapSelection,
    onCloseSelection,
    activeTab,
    onTabChange,
    onExpandSheet,
    onSearchPress,
    onCancelSearch,
    selectedRoute,
    onRouteClick,
    isSearchModeExiting,
  }: {
    isCollapsed: boolean;
    isSearchMode: boolean;
    mapSelection: MapSelection | null;
    onCloseSelection: () => void;
    activeTab: string;
    onTabChange: (tabId: string) => void;
    onExpandSheet: () => void;
    onSearchPress: () => void;
    onCancelSearch: () => void;
    selectedRoute: string | null;
    onRouteClick: (routeName: string) => void;
    isSearchModeExiting?: boolean;
  }) => {
    const detailScrollRef = React.useRef<any>(null);

    React.useEffect(() => {
      if (mapSelection) {
        detailScrollRef.current?.scrollTo?.({ y: 0, animated: false });
      }
    }, [mapSelection]);

    if (mapSelection) {
      return (
        <MapSelectionDetails
          selection={mapSelection}
          onClose={onCloseSelection}
          scrollRef={detailScrollRef}
        />
      );
    }

    if (isSearchMode) {
      return <SearchContent onCancel={onCancelSearch} />;
    }

    return (
      <>
        <Pressable onPress={isCollapsed ? onExpandSheet : undefined}>
          <SearchBar
            onSearchPress={onSearchPress}
            disabled={isSearchModeExiting}
          />
        </Pressable>

        {!isCollapsed && (
          <>
            <NearestStopsSection
              activeTab={activeTab}
              onTabChange={onTabChange}
              selectedRoute={selectedRoute}
              onRouteClick={onRouteClick}
            />

            <FavoritesSection onSearchPress={onSearchPress} />
          </>
        )}
      </>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison: re-render only if these specific props change
    return (
      prevProps.isCollapsed === nextProps.isCollapsed &&
      prevProps.isSearchMode === nextProps.isSearchMode &&
      prevProps.mapSelection === nextProps.mapSelection &&
      prevProps.onCloseSelection === nextProps.onCloseSelection &&
      prevProps.activeTab === nextProps.activeTab &&
      prevProps.onTabChange === nextProps.onTabChange &&
      prevProps.onExpandSheet === nextProps.onExpandSheet &&
      prevProps.onSearchPress === nextProps.onSearchPress &&
      prevProps.onCancelSearch === nextProps.onCancelSearch &&
      prevProps.selectedRoute === nextProps.selectedRoute &&
      prevProps.onRouteClick === nextProps.onRouteClick &&
      prevProps.isSearchModeExiting === nextProps.isSearchModeExiting
    );
  }
);
