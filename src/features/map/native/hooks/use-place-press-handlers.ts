import React, { useRef } from 'react';
import type { MarkerPressEvent } from 'react-native-maps';

import { getPlaceDetails } from '@/api/google-maps/places';
import type { NUS_LANDMARKS } from '@/components/landmark-marker-icons';

import type { MapPlaceSelection, MapSelection } from '../types';
import { createClickDebouncer } from '../utils/click-debouncer';

/**
 * Press handlers that resolve place details (landmarks, bus stops, Google POIs)
 */
export function usePlacePressHandlers({
  enablePlaceDetails,
  emitSelection,
}: {
  enablePlaceDetails: boolean;
  emitSelection: (selection: MapSelection | null) => void;
}) {
  // Click debouncing and request tracking to prevent double-click issues
  const clickDebouncerRef = useRef(createClickDebouncer(400));
  const pendingClickRef = useRef<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleLandmarkPress = React.useCallback(
    (landmark: (typeof NUS_LANDMARKS)[0]) => async (e: MarkerPressEvent) => {
      // Log immediately to detect if handler is called at all
      console.log(`[LandmarkPress:RAW] Handler function called for: ${landmark.name}`);
      
      const clickTimestamp = Date.now();
      const landmarkName = landmark.name;
      
      console.log(`[LandmarkPress] Landmark pressed at ${clickTimestamp}:`, {
        name: landmarkName,
        hasPlaceId: !!landmark.placeId,
        pendingClick: pendingClickRef.current,
      });

      e.stopPropagation();
      if (!enablePlaceDetails) {
        console.log('[LandmarkPress] Place details disabled, ignoring click');
        return;
      }

      // Guard: prevent duplicate simultaneous clicks
      if (pendingClickRef.current) {
        console.log(`[LandmarkPress] Click already pending for ${landmarkName}, ignoring duplicate`);
        return;
      }

      // Use debouncer to prevent rapid successive clicks
      console.log('[LandmarkPress] About to call debouncer.execute()', {
        debouncer: !!clickDebouncerRef.current,
        debounceExecute: !!clickDebouncerRef.current?.execute,
      });
      clickDebouncerRef.current.execute(async () => {
        console.log(`[LandmarkPress] Debounce callback executing for ${landmarkName}`);
        pendingClickRef.current = true;

        // Cancel any pending async operations
        if (abortControllerRef.current) {
          console.log('[LandmarkPress] Aborting previous async operation');
          abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        try {
          // If we have a Google Place ID, fetch full details (matching web behavior)
          if (landmark.placeId) {
            console.log('[LandmarkPress] Fetching place details for:', landmark.placeId);
            try {
              const data = await getPlaceDetails(landmark.placeId);
              
              // Check if this request was aborted
              if (abortControllerRef.current?.signal.aborted) {
                console.log('[LandmarkPress] Request was aborted, skipping result processing');
                pendingClickRef.current = false;
                return;
              }

              if (data.result) {
                const place: any = data.result;
                console.log('[LandmarkPress] Place details fetched successfully:', {
                  name: place.name,
                  hasPhotos: !!place.photos?.length,
                });

                // Build photo URL if available
                let photoUrl: string | undefined;
                if (place.photos && place.photos.length > 0) {
                  const photoReference = place.photos[0].photo_reference;
                  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
                  photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${photoReference}&key=${apiKey}`;
                }

                emitSelection({
                  type: 'place',
                  place: {
                  name: place.name || landmark.name,
                  address: place.formatted_address || landmark.address,
                  coordinates: {
                    latitude:
                      place.geometry?.location?.lat || landmark.coordinates.lat,
                    longitude:
                      place.geometry?.location?.lng || landmark.coordinates.lng,
                  },
                  type: 'google-place',
                  photo: photoUrl,
                  rating: place.rating,
                  userRatingsTotal: place.user_ratings_total,
                  priceLevel: place.price_level,
                  openNow: place.opening_hours?.open_now,
                  },
                });
                pendingClickRef.current = false;
                return;
              }
            } catch (err) {
              if ((err as any)?.name === 'AbortError') {
                console.log('[LandmarkPress] Async operation was aborted');
              } else {
                console.error('[LandmarkPress] Failed to fetch place details for', landmark.name, err);
              }
            }
          }

          // Fallback: just show basic landmark info
          const safePlaceType: MapPlaceSelection['type'] =
            landmark.type === 'hospital' ||
            landmark.type === 'mrt' ||
            landmark.type === 'library' ||
            landmark.type === 'bus-terminal'
              ? landmark.type
              : 'location';

          console.log('[LandmarkPress] Emitting basic landmark selection:', {
            name: landmark.name,
            type: safePlaceType,
          });

          emitSelection({
            type: 'place',
            place: {
              name: landmark.name,
              address: landmark.address,
              coordinates: {
                latitude: landmark.coordinates.lat,
                longitude: landmark.coordinates.lng,
              },
              type: safePlaceType,
            },
          });
          pendingClickRef.current = false;
        } catch (error) {
          console.error('[LandmarkPress] Unexpected error in landmark handler:', error);
          pendingClickRef.current = false;
        }
      });
    },
    [emitSelection]
  );

  const handleBusStopPress = React.useCallback(
    (stop: any) => (e: MarkerPressEvent) => {
      // Log immediately to detect if handler is called at all
      const stopName = stop.ShortName || stop.caption || stop.name;
      console.log(`[BusStopPress:RAW] Handler function called for: ${stopName}`);
      
      const clickTimestamp = Date.now();
      
      console.log(`[BusStopPress] Bus stop pressed at ${clickTimestamp}:`, {
        name: stopName,
        pendingClick: pendingClickRef.current,
      });

      e.stopPropagation();
      if (!enablePlaceDetails) {
        console.log('[BusStopPress] Place details disabled, ignoring click');
        return;
      }

      // Guard: prevent duplicate simultaneous clicks
      if (pendingClickRef.current) {
        console.log(`[BusStopPress] Click already pending for ${stopName}, ignoring duplicate`);
        return;
      }

      // Use debouncer to prevent rapid successive clicks
      console.log('[BusStopPress] About to call debouncer.execute()', {
        debouncer: !!clickDebouncerRef.current,
        debounceExecute: !!clickDebouncerRef.current?.execute,
      });
      clickDebouncerRef.current.execute(() => {
        console.log(`[BusStopPress] Debounce callback executing for ${stopName}`);
        pendingClickRef.current = true;

        try {
          console.log('[BusStopPress] Emitting bus stop selection:', {
            name: stopName,
            latitude: stop.latitude,
            longitude: stop.longitude,
          });

          emitSelection({
            type: 'place',
            place: {
              name: stopName,
              address: undefined,
              coordinates: { latitude: stop.latitude, longitude: stop.longitude },
              stopId: stop.name,
              type: 'bus-stop',
            },
          });
          pendingClickRef.current = false;
        } catch (error) {
          console.error('[BusStopPress] Unexpected error in bus stop handler:', error);
          pendingClickRef.current = false;
        }
      });
    },
    [enablePlaceDetails, emitSelection]
  );

  // Handle Google Places POI clicks (Google Maps native POI overlays)
  const handlePoiClick = React.useCallback(
    async (event: any) => {
      // Log immediately to detect if handler is called at all
      const { placeId, name, coordinate } = event.nativeEvent;
      console.log(`[PoiClick:RAW] Handler function called for: ${name} (${placeId})`);
      
      const clickTimestamp = Date.now();

      console.log(`[PoiClick] POI clicked at ${clickTimestamp}:`, {
        placeId,
        name,
        coordinate,
        enablePlaceDetails,
        pendingClick: pendingClickRef.current,
      });

      if (!placeId || !enablePlaceDetails) {
        console.log('[PoiClick] Missing placeId or place details disabled, ignoring');
        return;
      }

      // Guard: prevent duplicate simultaneous clicks
      if (pendingClickRef.current) {
        console.log(`[PoiClick] Click already pending for ${name}, ignoring duplicate`);
        return;
      }

      // Use debouncer to prevent rapid successive clicks
      console.log('[PoiClick] About to call debouncer.execute()', {
        debouncer: !!clickDebouncerRef.current,
        debounceExecute: !!clickDebouncerRef.current?.execute,
      });
      clickDebouncerRef.current.execute(async () => {
        console.log(`[PoiClick] Debounce callback executing for ${name}`);
        pendingClickRef.current = true;

        // Cancel any pending async operations
        if (abortControllerRef.current) {
          console.log('[PoiClick] Aborting previous async operation');
          abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        try {
          // Fetch place details from backend using the API helper
          console.log('[PoiClick] Fetching place details for:', placeId);
          const data = await getPlaceDetails(placeId);

          // Check if this request was aborted
          if (abortControllerRef.current?.signal.aborted) {
            console.log('[PoiClick] Request was aborted, skipping result processing');
            pendingClickRef.current = false;
            return;
          }

          if (data.result) {
            const place = data.result as any;
            console.log('[PoiClick] Place details fetched successfully:', {
              name: place.name,
              hasPhotos: !!place.photos?.length,
            });

            // Get photo URL if available - use Google's photo service directly
            let photoUrl: string | undefined;
            if (place.photos && place.photos.length > 0) {
              const photoReference = place.photos[0].photo_reference;
              const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
              // Use Google's Place Photo API directly
              photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${photoReference}&key=${apiKey}`;
            }

            emitSelection({
              type: 'place',
              place: {
                name: place.name || name,
                address: place.formatted_address || place.vicinity,
                coordinates: {
                  latitude: place.geometry?.location?.lat || coordinate.latitude,
                  longitude: place.geometry?.location?.lng || coordinate.longitude,
                },
                type: 'google-place',
                photo: photoUrl,
                rating: place.rating,
                userRatingsTotal: place.user_ratings_total,
                priceLevel: place.price_level,
                openNow: place.opening_hours?.open_now,
              },
            });
          } else {
            // Fallback if API fails
            console.log('[PoiClick] No result data, using fallback');
            emitSelection({
              type: 'place',
              place: {
                name: name,
                address: undefined,
                coordinates: coordinate,
                type: 'google-place',
              },
            });
          }
          pendingClickRef.current = false;
        } catch (error) {
          if ((error as any)?.name === 'AbortError') {
            console.log('[PoiClick] Async operation was aborted');
          } else {
            console.error('[PoiClick] Error fetching place details:', error);
            // Fallback on error
            emitSelection({
              type: 'place',
              place: {
                name: name,
                address: undefined,
                coordinates: coordinate,
                type: 'google-place',
              },
            });
          }
          pendingClickRef.current = false;
        }
      });
    },
    [enablePlaceDetails, emitSelection]
  );

  return { handleLandmarkPress, handleBusStopPress, handlePoiClick };
}
