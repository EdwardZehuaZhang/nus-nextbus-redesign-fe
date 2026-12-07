import type { useRouter } from 'expo-router';
import { Keyboard } from 'react-native';

import { getPlaceDetails } from '@/api/google-maps/places';
import type { PlaceAutocompleteResult } from '@/api/google-maps/types';
import { type BusStation } from '@/lib/bus-stations';
import { addRecentSearch } from '@/lib/storage/recent-searches';

import type {
  LatLngCoords,
  LocationItem,
  PanelState,
  SearchMode,
  SearchParam,
  SetState,
} from '../types';

export const useLocationSelection = ({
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
}: {
  router: ReturnType<typeof useRouter>;
  searchMode: SearchMode;
  activeStopId: string | null;
  setActiveStopId: SetState<string | null>;
  locations: LocationItem[];
  setLocations: SetState<LocationItem[]>;
  resetEditingState: () => void;
  setPanelState: SetState<PanelState>;
  setSearchText: SetState<string>;
  userLocation: LatLngCoords | null;
  currentDestination: string;
  destination: SearchParam;
  destinationAddress: SearchParam;
  customOrigin: SearchParam;
  customOriginLat: SearchParam;
  customOriginLng: SearchParam;
  userLat: SearchParam;
  userLng: SearchParam;
}) => {
  // Handle Google Place selection
  const handleGooglePlacePress = async (place: PlaceAutocompleteResult) => {
    console.log('[GOOGLE PLACE] Clicked:', place.structured_formatting.main_text);
    console.log('[GOOGLE PLACE] Place ID:', place.place_id);

    try {
      console.log('[GOOGLE PLACE] Fetching place details from backend API...');

      // Use backend API for place details
      const placeDetailsData = await getPlaceDetails(place.place_id);

      if (placeDetailsData.status === 'OK' && placeDetailsData.result) {
        const placeDetails = placeDetailsData.result;
        console.log('[GOOGLE PLACE] Got details from backend:', placeDetails);

        const destinationLat = placeDetails.geometry?.location?.lat;
        const destinationLng = placeDetails.geometry?.location?.lng;

        console.log('[GOOGLE PLACE] Coordinates:', { lat: destinationLat, lng: destinationLng });

        // Set the selected location based on search mode
        if (searchMode === 'destination') {
          setLocations((prev) => prev.map((loc) => loc.type === 'destination' ? { ...loc, text: place.structured_formatting.main_text, coords: destinationLat && destinationLng ? { lat: destinationLat, lng: destinationLng } : loc.coords } : loc));
          console.log('[GOOGLE PLACE] Setting as destination');
          // Update destination
          router.push({
            pathname: '/navigation' as any,
            params: {
              destination: place.structured_formatting.main_text,
              destinationAddress: placeDetails.formatted_address,
              destinationLat: destinationLat?.toString(),
              destinationLng: destinationLng?.toString(),
              userLat: userLocation?.latitude?.toString(),
              userLng: userLocation?.longitude?.toString(),
              customOrigin,
              customOriginLat,
              customOriginLng,
            },
          });
        } else if (searchMode === 'origin') {
          setLocations((prev) => prev.map((loc) => loc.type === 'origin' ? { ...loc, text: place.structured_formatting.main_text, coords: destinationLat && destinationLng ? { lat: destinationLat, lng: destinationLng } : loc.coords } : loc));
          console.log('[GOOGLE PLACE] Setting as origin');
          // Update origin
          router.replace({
            pathname: '/navigation' as any,
            params: {
              destination,
              destinationAddress,
              destinationLat,
              destinationLng,
              customOrigin: place.structured_formatting.main_text,
              customOriginLat: destinationLat?.toString(),
              customOriginLng: destinationLng?.toString(),
              userLat: userLocation?.latitude?.toString(),
              userLng: userLocation?.longitude?.toString(),
            },
          });
        } else if (searchMode === 'stop' && activeStopId) {
          setLocations((prev) => prev.map((loc) => loc.id === activeStopId ? { ...loc, text: place.structured_formatting.main_text, coords: destinationLat && destinationLng ? { lat: destinationLat, lng: destinationLng } : loc.coords, isEditable: false } : loc));
          setActiveStopId(null);
        }

        // Close the search panel
        resetEditingState();
        setPanelState('closed');
        setSearchText('');
        // Dismiss keyboard after React completes its state updates
        requestAnimationFrame(() => {
          Keyboard.dismiss();
        });
      } else {
        console.error('[GOOGLE PLACE] Backend API error:', placeDetailsData.status);
      }
    } catch (error) {
      console.error('[GOOGLE PLACE] Error getting place details:', error);
    }
  };

  // Handle location selection from search
  const handleLocationSelect = (item: BusStation) => {
    // Add to recent searches
    addRecentSearch(item);

    if (searchMode === 'origin') {
      // Update origin with selected location
      setLocations((prev) => prev.map((loc) => loc.type === 'origin' ? { ...loc, text: item.name, coords: item.coordinates ? { lat: item.coordinates.latitude, lng: item.coordinates.longitude } : loc.coords } : loc));
      router.replace({
        pathname: '/navigation' as any,
        params: {
          destination: currentDestination,
          customOrigin: item.name,
          customOriginLat: item.coordinates?.latitude?.toString(),
          customOriginLng: item.coordinates?.longitude?.toString(),
          userLat,
          userLng,
        },
      });
    } else if (searchMode === 'destination') {
      // Update destination with selected location
      setLocations((prev) => prev.map((loc) => loc.type === 'destination' ? { ...loc, text: item.name, coords: item.coordinates ? { lat: item.coordinates.latitude, lng: item.coordinates.longitude } : loc.coords } : loc));
      router.replace({
        pathname: '/navigation' as any,
        params: {
          destination: item.name,
          customOrigin: typeof customOrigin === 'string' ? customOrigin : undefined,
          customOriginLat: typeof customOriginLat === 'string' ? customOriginLat : undefined,
          customOriginLng: typeof customOriginLng === 'string' ? customOriginLng : undefined,
          userLat,
          userLng,
        },
      });
    } else if (searchMode === 'stop' && activeStopId) {
      // Update the stop with selected location
      setLocations(
        locations.map((loc) =>
          loc.id === activeStopId
            ? {
                ...loc,
                text: item.name,
                isEditable: false,
                coords: item.coordinates
                  ? { lat: item.coordinates.latitude, lng: item.coordinates.longitude }
                  : undefined,
              }
            : loc
        )
      );
      setActiveStopId(null);
    }

    // Close search panel and clear selection state
    resetEditingState();
    setPanelState('closed');
    setSearchText('');
    // Dismiss keyboard after React completes its state updates
    requestAnimationFrame(() => {
      Keyboard.dismiss();
    });
  };

  return { handleGooglePlacePress, handleLocationSelect };
};
