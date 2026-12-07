import { Animated, TextInput } from 'react-native';

import type { PlaceAutocompleteResult } from '@/api/google-maps/types';
import { SearchResults } from '@/components/shared-search';
import { Pressable, Text, View } from '@/components/ui';
import { Search as SearchIcon, Van } from '@/components/ui/icons';
import type { BusStation } from '@/lib/bus-stations';

import type { SearchSheet } from '../hooks/use-search-sheet';
import type { LatLngCoords, LocationItem, SetState } from '../types';

export function SearchPanel({
  sheet,
  userLocation,
  setLocations,
  revertEditingText,
  handleLocationSelect,
  handleGooglePlacePress,
}: {
  sheet: SearchSheet;
  userLocation: LatLngCoords | null;
  setLocations: SetState<LocationItem[]>;
  revertEditingText: () => void;
  handleLocationSelect: (item: BusStation) => void;
  handleGooglePlacePress: (place: PlaceAutocompleteResult) => Promise<void>;
}) {
  const {
    searchPanelAnimation,
    searchMode,
    searchText,
    setSearchTextAndSync,
    searchSelection,
    setSearchSelection,
    activeStopId,
    editingOriginalText,
    closeSearchPanel,
    recentSearches,
  } = sheet;

  return (
    <Animated.View
      style={{
        opacity: searchPanelAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 1],
        }),
      }}
    >
      {/* Search Header */}
      <View
        style={{
          marginBottom: 20,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#E5E5E5',
            backgroundColor: '#FFFFFF',
            paddingHorizontal: 12,
            paddingVertical: 8,
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
            elevation: 1,
          }}
        >
          <SearchIcon />
          <TextInput
            placeholder={
              searchMode === 'origin'
                ? 'Search for starting location...'
                : searchMode === 'destination'
                ? 'Search for destination...'
                : 'Search for stop location...'
            }
            placeholderTextColor="#737373"
            value={searchText}
            onChangeText={setSearchTextAndSync}
            selection={searchSelection}
            onSelectionChange={() => {
              if (searchSelection) {
                setSearchSelection(undefined);
              }
            }}
            autoFocus={true}
            style={{
              flex: 1,
              fontSize: 16,
              fontWeight: '500',
              color: '#211F26',
              paddingVertical: 0,
              paddingHorizontal: 0,
              margin: 0,
              textAlignVertical: 'center',
              includeFontPadding: false as any,
              lineHeight: 20,
              transform: [{ translateY: 0 }],
              outlineWidth: 0,
            }}
          />
        </View>
        <Pressable
          onPress={() => {
            // Revert any in-progress edits
            revertEditingText();

            // If canceling a stop search and the original was empty, remove the temp stop
            if (searchMode === 'stop' && activeStopId && editingOriginalText.trim().length === 0) {
              setLocations((prev) => prev.filter((loc) => loc.id !== activeStopId));
            }

            closeSearchPanel();
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: '500',
              color: '#274F9C',
            }}
          >
            Cancel
          </Text>
        </Pressable>
      </View>

      {/* Search Results or Recent Searches */}
      {searchText.trim().length > 0 ? (
        // Use shared SearchResults component
        <SearchResults
          searchText={searchText}
          userLocation={userLocation}
          onBusStationPress={handleLocationSelect}
          onGooglePlacePress={handleGooglePlacePress}
          useStyleProp={true}
        />
      ) : (
        // Recent Searches
        <View>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '500',
              color: '#737373',
              marginBottom: 12,
            }}
          >
            Recents
          </Text>
          {recentSearches.slice(0, 5).map((item, index) => {
            const IconComponent = item.icon || Van;
            return (
              <Pressable
                key={item.id}
                onPress={() => handleLocationSelect(item)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 12,
                  borderBottomWidth: index < recentSearches.slice(0, 5).length - 1 ? 1 : 0,
                  borderBottomColor: '#E5E5E5',
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 18,
                    backgroundColor: '#F5F5F5',
                    padding: 8,
                  }}
                >
                  <IconComponent style={{ width: 20, height: 20 }} />
                </View>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 16,
                    fontWeight: '500',
                    color: '#211F26',
                  }}
                >
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </Animated.View>
  );
}
