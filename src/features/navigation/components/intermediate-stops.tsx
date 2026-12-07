import React from 'react';
import { Platform } from 'react-native';

import type { RouteStep } from '@/api';
import { useNearestBusStop, useStopsBetween } from '@/api/lta/hooks';
import { Text, View } from '@/components/ui';

/**
 * Component to display intermediate bus stops using LTA API
 */
export const IntermediateStops = React.memo(({
  step,
  serviceNo,
  isExpanded,
}: {
  step: RouteStep;
  serviceNo: string;
  isExpanded: boolean;
}) => {
  const departureStop = step.transitDetails?.stopDetails?.departureStop;
  const arrivalStop = step.transitDetails?.stopDetails?.arrivalStop;

  // LTA API doesn't work on web due to CORS - only fetch on mobile
  const isWeb = Platform.OS === 'web';

  // Always call hooks (never conditionally) - moved outside conditional
  // Find nearest LTA bus stops to the Google Maps coordinates
  const { data: fromLTAStop } = useNearestBusStop(
    departureStop?.location?.latLng?.latitude || 0,
    departureStop?.location?.latLng?.longitude || 0,
    150, // 150m radius
    !isWeb && !!departureStop && isExpanded
  );

  const { data: toLTAStop } = useNearestBusStop(
    arrivalStop?.location?.latLng?.latitude || 0,
    arrivalStop?.location?.latLng?.longitude || 0,
    150,
    !isWeb && !!arrivalStop && isExpanded
  );

  // Fetch intermediate stops if we found matching LTA stops
  const { data: intermediateStops, isLoading } = useStopsBetween(
    serviceNo,
    fromLTAStop?.BusStopCode || '',
    toLTAStop?.BusStopCode || '',
    1, // Default to direction 1 (we could make this smarter)
    !isWeb && !!fromLTAStop && !!toLTAStop && isExpanded
  );

  if (!isExpanded) return null;

  // Show message on web platform
  if (isWeb) {
    return (
      <View
        style={{
          paddingLeft: 24,
          paddingVertical: 8,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: '400',
            color: '#999',
            fontFamily: 'Inter',
            fontStyle: 'italic',
          }}
        >
          Detailed stop list available on mobile only
        </Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View
        style={{
          paddingLeft: 24,
          paddingVertical: 8,
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: '400',
            color: '#737373',
            fontFamily: 'Inter',
            fontStyle: 'italic',
          }}
        >
          Loading stops...
        </Text>
      </View>
    );
  }

  if (!intermediateStops || intermediateStops.length === 0) {
    const numStops = step.transitDetails?.stopCount || 0;
    const boardingStop = departureStop?.name || 'Unknown';
    const alightingStop = arrivalStop?.name || 'Unknown';

    return (
      <View
        style={{
          paddingLeft: 24,
          paddingVertical: 8,
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: '400',
            color: '#737373',
            fontFamily: 'Inter',
            fontStyle: 'italic',
          }}
        >
          {numStops} {numStops === 1 ? 'stop' : 'stops'} between {boardingStop}{' '}
          and {alightingStop}
        </Text>
      </View>
    );
  }

  // Display the list of intermediate stops
  return (
    <View
      style={{
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 8,
        paddingLeft: 24,
        paddingVertical: 8,
      }}
    >
      {intermediateStops.map((stop, index) => {
        const isFirst = index === 0;
        const isLast = index === intermediateStops.length - 1;

        return (
          <View
            key={`${stop.BusStopCode}-${stop.StopSequence}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                borderWidth: 1,
                borderColor: isFirst || isLast ? '#211F26' : '#A3A3A3',
                backgroundColor: 'transparent',
              }}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: isFirst || isLast ? '500' : '400',
                color: isFirst || isLast ? '#211F26' : '#525252',
                fontFamily: 'Inter',
              }}
            >
              {stop.stopDetails?.Description || `Stop ${stop.BusStopCode}`}
            </Text>
          </View>
        );
      })}
    </View>
  );
});

IntermediateStops.displayName = 'IntermediateStops';
