import { useQueryClient } from '@tanstack/react-query';
import React from 'react';

import {
  calculateDistance,
  formatDistance,
  sortShuttlesByArrival,
  useBusStops,
  useServiceDescriptions,
  useShuttleService,
} from '@/api';
import { getActiveBuses } from '@/api/bus/api';
import { AnimatedDots } from '@/components/animated-dots';
import { Text, View } from '@/components/ui';
import { type LocationCoords, useLocation } from '@/lib/hooks/use-location';

import type { BusRoute } from '../types';
import { buildBusRoutes } from '../utils/bus-routes';
import { BusRouteCard } from './bus-route-card';
import { TabBar } from './tab-bar';

/* eslint-disable max-lines-per-function */
export const NearestStopsSection = ({
  activeTab,
  onTabChange,
  selectedRoute,
  onRouteClick,
}: {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  selectedRoute: string | null;
  onRouteClick: (routeName: string) => void;
}) => {
  // Get user's current location
  const {
    coords: userLocation,
    error: locationError,
    loading: locationLoading,
  } = useLocation();

  // Log user location when homepage loads
  // React.useEffect(() => {
  //   console.log('🏠 Homepage (Transit) Loaded - User Location:');
  //   if (locationLoading) {
  //     console.log('   Status: Loading location...');
  //   } else if (locationError) {
  //     console.log('   Status: Error -', locationError);
  //     console.log('   Will use fallback location (SDE3)');
  //   } else if (userLocation) {
  //     console.log('   ✅ GPS Location:', {
  //       latitude: userLocation.latitude,
  //       longitude: userLocation.longitude,
  //     });
  //   } else {
  //     console.log('   Status: No location available yet');
  //   }
  // }, [userLocation, locationError, locationLoading]);

  // Fallback to SDE3 coordinates if geolocation fails
  const SDE3_FALLBACK_COORDS: LocationCoords = {
    latitude: 1.2976164142477022,
    longitude: 103.77048361789565,
  };

  // Use actual location if available, otherwise fall back to SDE3
  const effectiveLocation =
    userLocation || (locationError ? SDE3_FALLBACK_COORDS : null);

  // Fetch all bus stops from the API
  const {
    data: busStopsData,
    isLoading: busStopsLoading,
    isError: busStopsError,
  } = useBusStops();

  // Calculate nearest stops based on user location
  const nearestStops = React.useMemo(() => {
    if (!effectiveLocation || !busStopsData?.BusStopsResult?.busstops) {
      // Return empty array if no location - we'll show error message instead
      return [];
    }

    const stops = busStopsData.BusStopsResult.busstops
      .map((stop) => {
        const distance = calculateDistance({
          lat1: effectiveLocation.latitude,
          lon1: effectiveLocation.longitude,
          lat2: stop.latitude,
          lon2: stop.longitude,
        });

        return {
          id: stop.name, // Use 'name' field (API code like 'YIH', 'CLB', 'UHC-OPP') for ShuttleService endpoint
          // Without a real location the distance is measured from SDE3, so hide it.
          label: userLocation
            ? `${stop.ShortName} (${formatDistance(distance)})`
            : stop.ShortName,
          distance,
        };
      })
      .sort((a, b) => (a.distance || 0) - (b.distance || 0))
      .slice(0, 2); // Get the 2 nearest stops

    return stops;
  }, [effectiveLocation, busStopsData, userLocation]);

  // Update activeTab when nearest stops change (only if current tab is not in nearest stops)
  React.useEffect(() => {
    if (
      nearestStops.length > 0 &&
      !nearestStops.find((s) => s.id === activeTab)
    ) {
      onTabChange(nearestStops[0].id);
    }
  }, [nearestStops, activeTab, onTabChange]);

  // Fetch shuttle service data for the active bus stop
  const { data: shuttleData, isLoading } = useShuttleService(activeTab);

  // Fetch service descriptions to get route colors
  const { data: serviceDescriptions } = useServiceDescriptions();

  // Create a color map from service descriptions
  const colorMap = React.useMemo(() => {
    if (!serviceDescriptions?.ServiceDescriptionResult?.ServiceDescription) {
      return {};
    }

    return serviceDescriptions.ServiceDescriptionResult.ServiceDescription.reduce(
      (map, service) => {
        map[service.Route] = service.Color;
        return map;
      },
      {} as Record<string, string>
    );
  }, [serviceDescriptions]);

  // Transform API data to match the BusRoute format
  const currentBusRoutes: BusRoute[] = React.useMemo(() => {
    if (!shuttleData?.ShuttleServiceResult?.shuttles) {
      return [];
    }

    // Sort shuttles by arrival time (closest first)
    const sortedShuttles = sortShuttlesByArrival(
      shuttleData.ShuttleServiceResult.shuttles
    );

    return buildBusRoutes(sortedShuttles, colorMap);
  }, [shuttleData, colorMap]);

  // Prefetch bus data for all routes in nearest stops after they're loaded
  const queryClient = useQueryClient();
  React.useEffect(() => {
    if (currentBusRoutes.length === 0) {
      return;
    }

    // List of obsolete routes to skip prefetching
    const OBSOLETE_ROUTES = ['E', 'L'];

    // Extract route codes from currentBusRoutes
    const routeCodes = currentBusRoutes
      .map((route) => route.route as any)
      .filter((routeCode) => !OBSOLETE_ROUTES.includes(routeCode));

    // Prefetch bus data for each route
    routeCodes.forEach((routeCode) => {
      queryClient
        .prefetchQuery({
          queryKey: ['activeBuses', routeCode],
          queryFn: () => getActiveBuses(routeCode),
          staleTime: 1 * 1000, // 1 second
        })
        .then(() => {})
        .catch((error) => {
          // Silently ignore errors for obsolete or unavailable routes
          if (error?.response?.status === 500) {
            console.log(
              `[🚌 BUS PREFETCH] ⚠️ Route ${routeCode} unavailable (possibly obsolete)`
            );
          } else {
            console.error(
              `[🚌 BUS PREFETCH] ❌ Failed to prefetch bus data for route ${routeCode}:`,
              error
            );
          }
        });
    });
  }, [currentBusRoutes, queryClient]);

  return (
    <View className="mb-6">
      <Text
        className="mb-2 text-sm font-medium text-neutral-500"
        style={{ fontFamily: 'Inter' }}
      >
        {userLocation || !locationError ? 'Nearest Stops' : 'Stops near SDE 3'}
      </Text>

      {nearestStops.length === 0 ? (
        <View className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm">
          <View className="items-center">
            {locationLoading ? (
              <>
                <Text className="mb-2 text-center text-base font-semibold text-neutral-700">
                  Getting your location
                  <AnimatedDots interval={400} />
                </Text>
                <Text className="text-center text-sm text-neutral-500">
                  This will take a second
                </Text>
              </>
            ) : busStopsLoading ? (
              <>
                <Text className="mb-2 text-center text-base font-semibold text-neutral-700">
                  Loading bus stops
                  <AnimatedDots interval={400} />
                </Text>
                <Text className="text-center text-sm text-neutral-500">
                  This will take a moment
                </Text>
              </>
            ) : locationError ? (
              <>
                <Text className="mb-2 text-center text-base font-semibold text-neutral-700">
                  Location unavailable
                </Text>
                <Text className="text-center text-sm text-neutral-500">
                  Enable location permission in settings
                </Text>
              </>
            ) : busStopsError ? (
              <>
                <Text className="mb-2 text-center text-base font-semibold text-neutral-700">
                  Bus stops unavailable
                </Text>
                <Text className="text-center text-sm text-neutral-500">
                  Please check your connection and try again
                </Text>
              </>
            ) : (
              <>
                <Text className="mb-2 text-center text-base font-semibold text-neutral-700">
                  No nearby stops
                </Text>
                <Text className="text-center text-sm text-neutral-500">
                  Try moving closer to campus or refresh
                </Text>
              </>
            )}
          </View>
        </View>
      ) : (
        <>
          <TabBar
            tabs={nearestStops}
            activeTab={activeTab}
            onTabChange={onTabChange}
          />

          <View className="rounded-b-md border border-t-0 border-neutral-200 bg-white p-2 shadow-sm">
            {isLoading ? (
              <View className="items-center py-8">
                <Text className="text-sm text-neutral-500">
                  Loading bus data...
                </Text>
              </View>
            ) : currentBusRoutes.length === 0 ? (
              <View className="items-center py-8">
                <Text className="text-sm text-neutral-500">
                  No buses available
                </Text>
                <Text className="text-xs text-neutral-400 mt-2">
                  Mon - Sat: 07:00 - 23:00
                </Text>
                <Text className="text-xs text-neutral-400">
                  Sun/Public Holiday: 9:00 - 22:00
                </Text>
              </View>
            ) : (
              <View className="gap-2">
                <View className="flex-row gap-2">
                  {currentBusRoutes.slice(0, 3).map((route) => (
                    <BusRouteCard
                      key={route.route}
                      route={route}
                      isSelected={selectedRoute === route.route}
                      onPress={() => onRouteClick(route.route)}
                    />
                  ))}
                  {currentBusRoutes.length < 3 &&
                    Array.from({ length: 3 - currentBusRoutes.length }).map(
                      (_, i) => <View key={`empty-${i}`} className="flex-1" />
                    )}
                </View>
                {currentBusRoutes.length > 3 && (
                  <View className="flex-row gap-2">
                    {currentBusRoutes.slice(3, 6).map((route) => (
                      <BusRouteCard
                        key={route.route}
                        route={route}
                        isSelected={selectedRoute === route.route}
                        onPress={() => onRouteClick(route.route)}
                      />
                    ))}
                    {currentBusRoutes.length < 6 &&
                      Array.from({
                        length: 6 - currentBusRoutes.length,
                      }).map((_, i) => (
                        <View key={`empty-row2-${i}`} className="flex-1" />
                      ))}
                  </View>
                )}
              </View>
            )}
          </View>
        </>
      )}
    </View>
  );
};
