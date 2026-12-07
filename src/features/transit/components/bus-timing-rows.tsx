import React from 'react';

import { View } from '@/components/ui';

import type { BusRoute } from '../types';
import { CrowdingIndicator } from './crowding-indicator';
import { DynamicBusTime } from './dynamic-bus-time';

export const BusTimingRows = ({ times }: { times: BusRoute['times'] }) => {
  // Filter out N/A times to hide entire rows
  const validTimes = times.filter((timeItem) => timeItem.time !== 'N/A');

  return (
    <View
      style={{
        borderBottomLeftRadius: 6,
        borderBottomRightRadius: 6,
        overflow: 'hidden',
      }}
    >
      {validTimes.map((timeItem, index) => {
        const isLast = index === validTimes.length - 1;
        return (
          <View
            key={`timing-${index}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#ffffff',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderBottomWidth: isLast ? 0 : 1,
              borderColor: '#e5e5e5',
            }}
          >
            <DynamicBusTime
              time={timeItem.time}
              textColor={timeItem.textColor}
            />
            <CrowdingIndicator crowding={timeItem.crowding} />
          </View>
        );
      })}
    </View>
  );
};
