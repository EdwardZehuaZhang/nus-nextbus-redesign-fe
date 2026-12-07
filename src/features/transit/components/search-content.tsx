import { router } from 'expo-router';
import React from 'react';
import { Keyboard, TextInput } from 'react-native';

import { getPlaceDetails } from '@/api/google-maps/places';
import type { PlaceAutocompleteResult } from '@/api/google-maps/types';
import { SearchResults } from '@/components/shared-search';
import { Pressable, ScrollView, Text, View } from '@/components/ui';
import {
  BookOpen,
  FirstAid,
  Search as SearchIcon,
  Train,
  Van,
} from '@/components/ui/icons';
import { type BusStation, getBusStationById } from '@/lib/bus-stations';
import { useLocation } from '@/lib/hooks/use-location';
import {
  addRecentSearch,
  getRecentSearches,
} from '@/lib/storage/recent-searches';

import { popularSearches } from '../constants';
import type { PopularSearchItem, RecentSearchItem } from '../types';
import { PopularSearchCard, RecentSearchCard } from './search-cards';

/* eslint-disable max-lines-per-function */
export const SearchContent = ({ onCancel }: { onCancel: () => void }) => {
  const [searchText, setSearchText] = React.useState('');
  const [recentSearches, setRecentSearches] = React.useState<
    RecentSearchItem[]
  >([]);
  const [showAllRecent, setShowAllRecent] = React.useState(false);
  const [showAllPopular, setShowAllPopular] = React.useState(false);
  const { coords: userLocation } = useLocation();

  // Load recent searches on component mount
  React.useEffect(() => {
    const loadRecentSearches = () => {
      const stored = getRecentSearches();
      const uiRecentSearches: RecentSearchItem[] = stored.map((item) => ({
        id: item.id,
        title: item.name,
        icon: getIconForType(item.type),
      }));
      setRecentSearches(uiRecentSearches);
    };

    loadRecentSearches();
  }, []);

  // Helper function to get icon component for type
  const getIconForType = (type: string) => {
    switch (type) {
      case 'mrt':
        return Train;
      case 'library':
      case 'academic':
        return BookOpen;
      case 'medical':
        return FirstAid;
      default:
        return Van;
    }
  };

  const handleResultPress = (item: BusStation) => {
    addRecentSearch(item);
    // Navigate to navigation page with user location
    router.push({
      pathname: '/navigation' as any,
      params: {
        destination: item.name,
        userLat: userLocation?.latitude?.toString(),
        userLng: userLocation?.longitude?.toString(),
      },
    });
  };

  const handleGooglePlacePress = async (place: PlaceAutocompleteResult) => {
    console.log(
      '[GOOGLE PLACE] 🖱️ Clicked:',
      place.structured_formatting.main_text
    );
    console.log('[GOOGLE PLACE] 📍 Place ID:', place.place_id);

    try {
      console.log(
        '[GOOGLE PLACE] 🔍 Fetching place details from backend API...'
      );

      // Use backend API for place details
      const placeDetailsData = await getPlaceDetails(place.place_id);

      if (placeDetailsData.status === 'OK' && placeDetailsData.result) {
        const placeDetails = placeDetailsData.result;
        console.log(
          '[GOOGLE PLACE] ✅ Got details from backend:',
          placeDetails
        );

        const destinationLat = placeDetails.geometry?.location?.lat;
        const destinationLng = placeDetails.geometry?.location?.lng;

        console.log('[GOOGLE PLACE] 🧭 Coordinates:', {
          lat: destinationLat,
          lng: destinationLng,
        });
        console.log('[GOOGLE PLACE] 🚀 Navigating to navigation page...');

        // Navigate to navigation page with place details and user location
        router.push({
          pathname: '/navigation' as any,
          params: {
            destination: place.structured_formatting.main_text,
            destinationAddress:
              placeDetails.formatted_address || place.description,
            destinationLat: destinationLat?.toString(),
            destinationLng: destinationLng?.toString(),
            userLat: userLocation?.latitude?.toString(),
            userLng: userLocation?.longitude?.toString(),
          },
        });
      } else {
        console.error(
          '[GOOGLE PLACE] ❌ Backend API error:',
          placeDetailsData.status
        );
      }
    } catch (error) {
      console.error('[GOOGLE PLACE] ❌ Error getting place details:', error);
    }
  };

  const handleRecentPress = (item: RecentSearchItem) => {
    const station = getBusStationById(item.id);
    if (station) {
      addRecentSearch(station);
      router.push({
        pathname: '/navigation' as any,
        params: {
          destination: item.title,
          userLat: userLocation?.latitude?.toString(),
          userLng: userLocation?.longitude?.toString(),
        },
      });
    }
  };

  const renderPopularItem = (item: PopularSearchItem) => {
    const handleNavPress = () => {
      Keyboard.dismiss();
      router.push({
        pathname: '/navigation' as any,
        params: {
          destination: item.title.replace('\n', ' '),
          userLat: userLocation?.latitude?.toString(),
          userLng: userLocation?.longitude?.toString(),
          ...(item.destinationLat && item.destinationLng
            ? {
                destinationLat: item.destinationLat,
                destinationLng: item.destinationLng,
              }
            : {}),
        },
      });
    };

    return (
      <PopularSearchCard
        key={item.id}
        item={item}
        showAllPopular={showAllPopular}
        onPress={handleNavPress}
      />
    );
  };

  const renderPopularSearches = () => {
    const displayItems = showAllPopular
      ? popularSearches
      : popularSearches.slice(0, 3);

    if (showAllPopular) {
      // Create rows with 2 items each
      const rows: PopularSearchItem[][] = [];
      for (let i = 0; i < displayItems.length; i += 2) {
        rows.push(displayItems.slice(i, i + 2));
      }

      return (
        <View className="w-full" style={{ gap: 8 }}>
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} className="flex-row" style={{ gap: 8 }}>
              {row.map((item) => renderPopularItem(item))}
            </View>
          ))}
        </View>
      );
    }

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={{ gap: 8, paddingRight: 20 }}
        style={{ marginLeft: -20, marginRight: -20, paddingLeft: 20 }}
      >
        {displayItems.map((item) => renderPopularItem(item))}
      </ScrollView>
    );
  };

  return (
    <>
      {/* Search Header */}
      <View className="mb-5 flex-row items-center gap-4">
        <View
          className="flex-1 flex-row items-center gap-2 rounded-md border border-neutral-200 bg-white px-3 shadow-sm"
          style={{ height: 40 }}
        >
          <SearchIcon />
          <TextInput
            className="flex-1"
            placeholder="Search for location..."
            placeholderTextColor="#737373"
            value={searchText}
            onChangeText={setSearchText}
            autoFocus={true}
            style={
              {
                flex: 1,
                fontSize: 16,
                fontWeight: '500',
                color: '#09090B',
                height: 40,
                paddingVertical: 0,
                paddingHorizontal: 0,
                margin: 0,
                textAlignVertical: 'center', // Android centering
                includeFontPadding: false as any, // Android typography padding
                lineHeight: 20, // match text-base (~16) with comfortable line height
                transform: [{ translateY: -0 }], // slight upward nudge to visually center
                outlineWidth: 0,
                // @ts-ignore - Web-specific properties to remove Safari focus outline
                outlineStyle: 'none',
                outline: 'none',
                WebkitTapHighlightColor: 'transparent',
              } as any
            }
          />
        </View>
        <Pressable onPress={onCancel}>
          <Text
            className="text-base font-medium"
            style={{ color: '#274F9C', fontFamily: 'Inter' }}
          >
            Cancel
          </Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
      >
        {searchText.trim().length > 0 ? (
          <SearchResults
            searchText={searchText}
            userLocation={userLocation}
            onBusStationPress={handleResultPress}
            onGooglePlacePress={handleGooglePlacePress}
            containerClassName="gap-4"
          />
        ) : (
          <View>
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <View className="mb-8">
                <View className="mb-2 flex-row items-center justify-between">
                  <Text
                    className="text-sm font-medium text-neutral-500"
                    style={{ fontFamily: 'Inter' }}
                  >
                    Recents
                  </Text>
                  <Pressable onPress={() => setShowAllRecent(!showAllRecent)}>
                    <Text
                      className="text-sm font-medium"
                      style={{ color: '#274F9C', fontFamily: 'Inter' }}
                    >
                      {showAllRecent ? 'View Less' : 'View More'}
                    </Text>
                  </Pressable>
                </View>
                {(showAllRecent
                  ? recentSearches
                  : recentSearches.slice(0, 3)
                ).map((item, index, array) => (
                  <RecentSearchCard
                    key={item.id}
                    item={item}
                    isLast={index === array.length - 1}
                    onPress={() => handleRecentPress(item)}
                  />
                ))}
              </View>
            )}

            {/* Popular Searches */}
            <View>
              <View className="mb-2 flex-row items-center justify-between">
                <Text
                  className="text-sm font-medium text-neutral-500"
                  style={{ fontFamily: 'Inter' }}
                >
                  Popular Searches
                </Text>
                <Pressable onPress={() => setShowAllPopular(!showAllPopular)}>
                  <Text
                    className="text-sm font-medium"
                    style={{ color: '#274F9C', fontFamily: 'Inter' }}
                  >
                    {showAllPopular ? 'View Less' : 'View More'}
                  </Text>
                </Pressable>
              </View>
              {renderPopularSearches()}
            </View>
          </View>
        )}
      </ScrollView>
    </>
  );
};
