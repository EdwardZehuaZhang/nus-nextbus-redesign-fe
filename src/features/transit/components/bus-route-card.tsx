import React from 'react';

import { Pressable, Text, View } from '@/components/ui';

import type { BusRoute } from '../types';
import { BusTimingRows } from './bus-timing-rows';

export const BusRouteCard = ({
  route,
  isSelected = false,
  onPress,
}: {
  route: BusRoute;
  isSelected?: boolean;
  onPress?: () => void;
}) => {
  const isDisabled = route.isPublicBus;

  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      disabled={isDisabled}
      style={{
        flex: 1,
        transform: isSelected ? [{ scale: 1.05 }] : [{ scale: 1 }],
      }}
    >
      <View
        style={{
          position: 'relative',
          borderTopLeftRadius: 6,
          borderTopRightRadius: 6,
          borderBottomLeftRadius: 6,
          borderBottomRightRadius: 6,
          borderWidth: 1,
          borderColor: '#e5e5e5',
          borderTopWidth: 0,
        }}
      >
        {/* Selection indicator overlay - doesn't affect layout */}
        {isSelected && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderWidth: 1.5,
              borderColor: route.color,
              borderRadius: 6,
              pointerEvents: 'none',
              zIndex: 10,
            }}
          />
        )}

        {/* Route Header */}
        <View
          className="h-8 items-center justify-center shadow-sm"
          style={{
            backgroundColor: route.color,
            borderTopLeftRadius: 6,
            borderTopRightRadius: 6,
            overflow: 'hidden',
          }}
        >
          <Text
            className="text-base font-semibold"
            style={{ color: '#FFFFFF', fontFamily: 'Inter', fontWeight: '600' }}
          >
            {route.route}
          </Text>
        </View>

        {/* Times List - Show up to 4 timings */}
        <BusTimingRows times={route.times.slice(0, 4)} />
      </View>
    </Pressable>
  );
};
