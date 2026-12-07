import Svg, { Path } from 'react-native-svg';

import { BusIndicator } from '@/components/bus-indicator';
import { Pressable, Text, View } from '@/components/ui';
import type { InternalBusRoute } from '@/lib/route-finding';

import type { SetState } from '../types';
import { CapacityIcons } from './icons';

export function InternalBusStep({
  bestInternalRoute,
  showIntermediateStops,
  setShowIntermediateStops,
}: {
  bestInternalRoute: InternalBusRoute;
  showIntermediateStops: boolean;
  setShowIntermediateStops: SetState<boolean>;
}) {
  // Get route color based on route code - MATCHING API COLORS
  const routeColor = bestInternalRoute.routeCode === 'A1' ? '#FF0000' : // Red
                   bestInternalRoute.routeCode === 'A2' ? '#E3CE0B' : // Yellow
                   bestInternalRoute.routeCode === 'D1' ? '#C77DE2' : // Light Purple
                   bestInternalRoute.routeCode === 'D2' ? '#6F1B6F' : // Dark Purple
                   bestInternalRoute.routeCode === 'K' ? '#345A9B' : // Blue
                   '#BFBFBF'; // L (Gray) or fallback

  const lineName = bestInternalRoute.routeCode;
  const boardingStop = bestInternalRoute.departureStop.caption;
  const alightingStop = bestInternalRoute.arrivalStop.caption;
  // Calculate actual wait time at bus stop (bus arrival time - walk time)
  const actualWaitTime = Math.max(0, bestInternalRoute.waitingTime - bestInternalRoute.walkToStopTime);
  const waitMinutes = Math.ceil(actualWaitTime / 60);
  // Use the bus arrival time (not wait time) - this is when the bus we're taking arrives
  const busArrivalMinutes = Math.ceil(bestInternalRoute.waitingTime / 60);
  const rideMinutes = Math.ceil(bestInternalRoute.busTravelTime / 60);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        overflow: 'visible',
        marginLeft: -2,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          flex: 1,
          overflow: 'visible',
        }}
      >
        <BusIndicator expanded={false} color={routeColor} />

        <View
          style={{
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 24,
            flex: 1,
          }}
        >
          {/* Boarding stop */}
          <View style={{ alignSelf: 'stretch' }}>
            <Text 
              numberOfLines={1}
              style={{ fontSize: 16, fontWeight: '500', color: '#211F26' }}>
              {boardingStop}
            </Text>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 8,
              }}
            >
              <View
                style={{
                  minWidth: 38,
                  height: 37,
                  backgroundColor: routeColor,
                  borderTopLeftRadius: 5,
                  borderBottomLeftRadius: 5,
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingHorizontal: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: '#FFFFFF',
                    fontFamily: 'Inter',
                  }}
                >
                  {lineName}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  height: 37,
                  borderTopWidth: 1,
                  borderRightWidth: 1,
                  borderBottomWidth: 1,
                  borderColor: '#E5E5E5',
                  borderTopRightRadius: 5,
                  borderBottomRightRadius: 5,
                  marginLeft: -1,
                  paddingHorizontal: 10,
                  overflow: 'visible',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 16,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '500',
                      color: '#211F26',
                      fontFamily: 'Inter',
                    }}
                  >
                    {busArrivalMinutes} Min
                  </Text>
                  <CapacityIcons opacity={1} />
                </View>
              </View>
            </View>

            <Pressable
              onPress={() => setShowIntermediateStops(!showIntermediateStops)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                marginTop: 8,
              }}
            >
              <View style={{ transform: [{ rotate: showIntermediateStops ? '180deg' : '0deg' }] }}>
                <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
                  <Path
                    d="M4 6L8 10L12 6"
                    stroke="#737373"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '500',
                  color: '#211F26',
                  fontFamily: 'Inter',
                }}
              >
                {bestInternalRoute.intermediateStops.length > 0 
                  ? `${bestInternalRoute.intermediateStops.length} stop${bestInternalRoute.intermediateStops.length !== 1 ? 's' : ''} in between • ${rideMinutes} min${rideMinutes !== 1 ? 's' : ''}`
                  : `Direct ride • ${rideMinutes} min${rideMinutes !== 1 ? 's' : ''}`
                }
              </Text>
            </Pressable>

            {/* Intermediate stops list */}
            {showIntermediateStops && bestInternalRoute.intermediateStops.length > 0 && (
              <View style={{ paddingLeft: 24, paddingTop: 8, gap: 8 }}>
                {bestInternalRoute.intermediateStops.map((stopName, index) => (
                  <View
                    key={index}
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
                        borderColor: '#A3A3A3',
                        backgroundColor: 'transparent',
                        flexShrink: 0,
                      }}
                    />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 13,
                        fontWeight: '400',
                        color: '#525252',
                        fontFamily: 'Inter',
                      }}
                    >
                      {stopName}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Alighting stop */}
          <View style={{ alignSelf: 'stretch' }}>
            <Text 
              numberOfLines={1}
              style={{ fontSize: 16, fontWeight: '500', color: '#211F26' }}>
              {alightingStop}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
