import { router } from 'expo-router';
import React from 'react';
import { Linking, useWindowDimensions } from 'react-native';

import {
  sortShuttlesByArrival,
  useServiceDescriptions,
  useShuttleService,
} from '@/api';
import { type MapSelection } from '@/components/interactive-map';
import {
  ActionButton,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { NavigationArrowIcon } from '@/components/ui/icons/navigation-arrow';
import { useLocation } from '@/lib/hooks/use-location';

import type { BusRoute } from '../types';
import { buildBusRoutes } from '../utils/bus-routes';
import { BusRouteCard } from './bus-route-card';

export const MapSelectionDetails = ({
  selection,
  onClose,
  scrollRef,
}: {
  selection: MapSelection;
  onClose: () => void;
  scrollRef: React.RefObject<any>;
}) => {
  const { coords: userLocation } = useLocation();
  const { width: windowWidth } = useWindowDimensions();
  const shouldStackActions = windowWidth < 360;
  const isBusStopSelection =
    selection.type === 'place' && selection.place.type === 'bus-stop';
  const busStopId = isBusStopSelection
    ? selection.place.stopId || selection.place.name
    : '';

  const { data: busStopShuttleData, isLoading: isBusStopLoading } =
    useShuttleService(busStopId, isBusStopSelection);

  const { data: busStopServiceDescriptions } = useServiceDescriptions();

  const busStopColorMap = React.useMemo(() => {
    if (
      !busStopServiceDescriptions?.ServiceDescriptionResult?.ServiceDescription
    ) {
      return {} as Record<string, string>;
    }

    return busStopServiceDescriptions.ServiceDescriptionResult.ServiceDescription.reduce(
      (map, service) => {
        map[service.Route] = service.Color;
        return map;
      },
      {} as Record<string, string>
    );
  }, [busStopServiceDescriptions]);

  const busStopRoutes: BusRoute[] = React.useMemo(() => {
    if (!busStopShuttleData?.ShuttleServiceResult?.shuttles) {
      return [];
    }

    const sortedShuttles = sortShuttlesByArrival(
      busStopShuttleData.ShuttleServiceResult.shuttles
    );

    return buildBusRoutes(sortedShuttles, busStopColorMap);
  }, [busStopShuttleData, busStopColorMap]);

  const openInMaps = (
    label: string,
    latitude: number,
    longitude: number,
    mapsUrl?: string
  ) => {
    if (mapsUrl) {
      Linking.openURL(mapsUrl);
      return;
    }
    const encodedLabel = encodeURIComponent(label);
    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}(${encodedLabel})`;
    Linking.openURL(fallbackUrl);
  };

  const startNavigation = (
    label: string,
    latitude: number,
    longitude: number
  ) => {
    router.push({
      pathname: '/navigation' as any,
      params: {
        destination: label,
        destinationLat: latitude.toString(),
        destinationLng: longitude.toString(),
        userLat: userLocation?.latitude?.toString(),
        userLng: userLocation?.longitude?.toString(),
      },
    });
  };

  const renderActionButtons = ({
    onNavigate,
    onOpenMaps,
  }: {
    onNavigate: () => void;
    onOpenMaps: () => void;
  }) => (
    <View
      style={{
        flexDirection: shouldStackActions ? 'column' : 'row',
        gap: 8,
        marginTop: 0,
      }}
    >
      <ActionButton
        label="Open in Maps"
        onPress={onOpenMaps}
        variant="secondary"
        labelOffsetY={0}
        fullWidth={!shouldStackActions}
      />
      <ActionButton
        label="Start navigation"
        onPress={onNavigate}
        variant="primary"
        icon={<NavigationArrowIcon fill="#FFFFFF" />}
        labelOffsetY={0}
        iconOffsetY={-2}
        fullWidth={!shouldStackActions}
      />
    </View>
  );

  return (
    <ScrollView
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}
    >
      <View style={{ position: 'relative' }}>
        <Pressable
          onPress={onClose}
          style={{
            position: 'absolute',
            top: -2,
            right: 4,
            transform: [{ translateX: 6 }],
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: '#F3F4F6',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
          }}
        >
          <Text style={{ fontSize: 20, color: '#374151', lineHeight: 20 }}>
            ×
          </Text>
        </Pressable>

        {selection.type === 'place' && (
          <View>
            {selection.place.photo && (
              <Image
                source={{ uri: selection.place.photo }}
                resizeMode="cover"
                style={{
                  width: '100%',
                  aspectRatio: 16 / 6,
                  borderRadius: 10,
                  marginBottom: 12,
                }}
              />
            )}
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 6 }}>
              {selection.place.name}
            </Text>
            {selection.place.address && (
              <Text
                style={{ fontSize: 14, color: '#6B7280', marginBottom: 10 }}
              >
                {selection.place.address}
              </Text>
            )}
            {(selection.place.rating ||
              selection.place.openNow !== undefined) && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                  flexWrap: 'wrap',
                }}
              >
                {selection.place.rating && (
                  <Text style={{ fontSize: 14, color: '#111827' }}>
                    {selection.place.rating.toFixed(1)} ★
                    {selection.place.userRatingsTotal
                      ? ` (${selection.place.userRatingsTotal})`
                      : ''}
                  </Text>
                )}
                {selection.place.openNow !== undefined && (
                  <Text
                    style={{
                      fontSize: 14,
                      color: selection.place.openNow ? '#188038' : '#D93025',
                    }}
                  >
                    {selection.place.openNow ? 'Open' : 'Closed'}
                  </Text>
                )}
              </View>
            )}
            {isBusStopSelection && (
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{ fontSize: 12, color: '#6B7280', marginBottom: 8 }}
                >
                  BUS SERVICES
                </Text>
                {isBusStopLoading ? (
                  <View style={{ alignItems: 'center', paddingVertical: 12 }}>
                    <Text style={{ fontSize: 13, color: '#6B7280' }}>
                      Loading bus data...
                    </Text>
                  </View>
                ) : busStopRoutes.length === 0 ? (
                  <View style={{ alignItems: 'center', paddingVertical: 12 }}>
                    <Text style={{ fontSize: 13, color: '#6B7280' }}>
                      No buses available
                    </Text>
                    <Text
                      style={{ fontSize: 12, color: '#9CA3AF', marginTop: 8 }}
                    >
                      Mon - Sat: 07:00 - 23:00
                    </Text>
                    <Text style={{ fontSize: 12, color: '#9CA3AF' }}>
                      Sun/Public Holiday: 9:00 - 22:00
                    </Text>
                  </View>
                ) : (
                  <View style={{ gap: 8 }}>
                    <View className="flex-row gap-2">
                      {busStopRoutes.slice(0, 3).map((route, index) => (
                        <BusRouteCard
                          key={`${route.route}-${index}`}
                          route={route}
                        />
                      ))}
                      {busStopRoutes.length < 3 &&
                        Array.from({ length: 3 - busStopRoutes.length }).map(
                          (_, i) => (
                            <View key={`empty-${i}`} className="flex-1" />
                          )
                        )}
                    </View>
                    {busStopRoutes.length > 3 && (
                      <View className="flex-row gap-2">
                        {busStopRoutes.slice(3, 6).map((route, index) => (
                          <BusRouteCard
                            key={`${route.route}-${index + 3}`}
                            route={route}
                          />
                        ))}
                        {busStopRoutes.length < 6 &&
                          Array.from({ length: 6 - busStopRoutes.length }).map(
                            (_, i) => (
                              <View
                                key={`empty-row2-${i}`}
                                className="flex-1"
                              />
                            )
                          )}
                      </View>
                    )}
                  </View>
                )}
              </View>
            )}
            {renderActionButtons({
              onNavigate: () =>
                startNavigation(
                  selection.place.name,
                  selection.place.coordinates.latitude,
                  selection.place.coordinates.longitude
                ),
              onOpenMaps: () =>
                openInMaps(
                  selection.place.name,
                  selection.place.coordinates.latitude,
                  selection.place.coordinates.longitude
                ),
            })}
          </View>
        )}

        {selection.type === 'printer' && (
          <View>
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 6 }}>
              {selection.printer.building} Printer
            </Text>
            <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}>
              LOCATION
            </Text>
            <Text style={{ fontSize: 14, color: '#111827', marginBottom: 12 }}>
              {selection.printer.location}
            </Text>
            <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}>
              OPERATING HOURS
            </Text>
            <Text style={{ fontSize: 14, color: '#111827', marginBottom: 16 }}>
              {selection.printer.hours}
            </Text>
            {renderActionButtons({
              onNavigate: () =>
                startNavigation(
                  `${selection.printer.building} Printer`,
                  selection.printer.coordinates.lat,
                  selection.printer.coordinates.lng
                ),
              onOpenMaps: () =>
                openInMaps(
                  `${selection.printer.building} Printer`,
                  selection.printer.coordinates.lat,
                  selection.printer.coordinates.lng,
                  selection.printer.googleMapsUrl
                ),
            })}
          </View>
        )}

        {selection.type === 'sports' && (
          <View>
            {selection.facility.imageSource && (
              <Image
                source={selection.facility.imageSource}
                resizeMode="cover"
                style={{
                  width: '100%',
                  aspectRatio: 16 / 6,
                  borderRadius: 10,
                  marginBottom: 12,
                }}
              />
            )}
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 6 }}>
              {selection.facility.name}
            </Text>
            {selection.facility.address && (
              <>
                <Text
                  style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}
                >
                  LOCATION
                </Text>
                <Text
                  style={{ fontSize: 14, color: '#111827', marginBottom: 12 }}
                >
                  {selection.facility.address}
                </Text>
              </>
            )}
            {selection.facility.hours && (
              <>
                <Text
                  style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}
                >
                  OPERATING HOURS
                </Text>
                <Text
                  style={{ fontSize: 14, color: '#111827', marginBottom: 16 }}
                >
                  {selection.facility.hours}
                </Text>
              </>
            )}
            {renderActionButtons({
              onNavigate: () =>
                startNavigation(
                  selection.facility.name,
                  selection.facility.coordinates.lat,
                  selection.facility.coordinates.lng
                ),
              onOpenMaps: () =>
                openInMaps(
                  selection.facility.name,
                  selection.facility.coordinates.lat,
                  selection.facility.coordinates.lng,
                  selection.facility.googleMapsUrl
                ),
            })}
          </View>
        )}

        {selection.type === 'canteen' && (
          <View>
            {selection.canteen.imageSource && (
              <Image
                source={selection.canteen.imageSource}
                resizeMode="cover"
                style={{
                  width: '100%',
                  aspectRatio: 16 / 6,
                  borderRadius: 10,
                  marginBottom: 12,
                }}
              />
            )}
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 6 }}>
              {selection.canteen.name}
            </Text>
            <Text style={{ fontSize: 14, color: '#6B7280', marginBottom: 10 }}>
              {selection.canteen.locationLabel}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                marginBottom: 12,
              }}
            >
              {selection.canteen.dietary.halal && (
                <Text
                  style={{
                    fontSize: 12,
                    color: '#374151',
                    backgroundColor: '#F3F4F6',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 6,
                    marginRight: 8,
                    marginBottom: 6,
                  }}
                >
                  🥙 Halal option
                </Text>
              )}
              {selection.canteen.dietary.vegetarian && (
                <Text
                  style={{
                    fontSize: 12,
                    color: '#374151',
                    backgroundColor: '#F3F4F6',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 6,
                    marginBottom: 6,
                  }}
                >
                  🥗 Vegetarian option
                </Text>
              )}
            </View>
            <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}>
              HOURS (TERM)
            </Text>
            <Text style={{ fontSize: 14, color: '#111827', marginBottom: 12 }}>
              {selection.canteen.hours.term
                .map(
                  (h: {
                    closed?: boolean;
                    days: string;
                    open?: string;
                    close?: string;
                  }) =>
                    h.closed
                      ? `${h.days}: Closed`
                      : `${h.days}: ${h.open} - ${h.close}`
                )
                .join('\n')}
            </Text>
            {selection.canteen.notes && selection.canteen.notes.length > 0 && (
              <>
                <Text
                  style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}
                >
                  NOTES
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: '#6B7280',
                    fontStyle: 'italic',
                    marginBottom: 16,
                  }}
                >
                  {selection.canteen.notes.join(' ')}
                </Text>
              </>
            )}
            {renderActionButtons({
              onNavigate: () =>
                startNavigation(
                  selection.canteen.name,
                  selection.canteen.coords.lat,
                  selection.canteen.coords.lng
                ),
              onOpenMaps: () =>
                openInMaps(
                  selection.canteen.name,
                  selection.canteen.coords.lat,
                  selection.canteen.coords.lng,
                  selection.canteen.mapsUrl
                ),
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
};
