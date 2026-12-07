import React from 'react';

import { BusIndicator } from '@/components/bus-indicator';
import { Pressable, Text, View } from '@/components/ui';
import { getTransitLineColor, isPublicBus } from '@/lib/transit-colors';

import type { SetState } from '../types';
import type { CombinedStep } from '../utils/combine-steps';
import { CapacityIcons, ChevronDown, DotDivider } from './icons';
import { IntermediateStops } from './intermediate-stops';

export const renderTransitStep = (
  combinedStep: CombinedStep,
  stepIndex: number,
  stepCount: number,
  currentDestination: string,
  expandedSteps: Record<number, boolean>,
  setExpandedSteps: SetState<Record<number, boolean>>
) => {
  // Transit step
  const step = combinedStep.step;

  // Safety check: ensure step exists for transit
  if (!step) {
    return null;
  }

  const lineName = step.transitDetails?.transitLine?.name || 'Bus';
  const boardingStop = step.transitDetails?.stopDetails?.departureStop?.name || 'Unknown';
  const alightingStop = step.transitDetails?.stopDetails?.arrivalStop?.name || currentDestination;
  const numStops = step.transitDetails?.stopCount || 3;
  const isExpanded = expandedSteps[stepIndex] || false;
  const toggleExpanded = () => {
    setExpandedSteps(prev => ({
      ...prev,
      [stepIndex]: !prev[stepIndex]
    }));
  };

  // Get the color from Google Maps API (already includes #)
  // If not provided, fall back to our helper function
  const apiColor = step.transitDetails?.transitLine?.color;
  const lineColor = apiColor && apiColor.startsWith('#') 
    ? apiColor 
    : apiColor 
      ? `#${apiColor}` 
      : getTransitLineColor(lineName);

  return (
    <React.Fragment key={`step-${stepIndex}`}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 12,
          marginLeft: -6,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 8,
            flex: 1,
          }}
        >
          <BusIndicator expanded={isExpanded} color={lineColor} />

          <View
            style={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 24,
              flex: 1,
            }}
          >
            {/* Start Bus Stop */}
            <View
              style={{
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 8,
                alignSelf: 'stretch',
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '500',
                  color: '#211F26',
                }}
              >
                {boardingStop}
              </Text>

              {/* Bus Route Badge with Timing */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  height: 37,
                  borderRadius: 5,
                  overflow: 'visible',
                }}
              >
                {/* Bus Number Badge */}
                <View
                  style={{
                    minWidth: 38,
                    height: 37,
                    backgroundColor: lineColor,
                    borderTopLeftRadius: 5,
                    borderBottomLeftRadius: 5,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 8,
                  }}
                >
                  <Text
                    numberOfLines={1}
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

                {/* Timing Info */}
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
                    overflow: 'visible',
                    marginLeft: -1,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 10,
                      paddingVertical: 7,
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
                      1 Min
                    </Text>
                    <CapacityIcons opacity={1} />
                  </View>
                </View>
              </View>

              {/* Expandable Ride Info - Only show for internal NUS buses */}
              {!isPublicBus(lineName) && !lineName.toUpperCase().includes('MRT') && !lineName.toUpperCase().includes('LRT') && (
                <>
                  <Pressable
                    onPress={toggleExpanded}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <View
                      style={{
                        transform: [{ rotate: isExpanded ? '180deg' : '0deg' }],
                      }}
                    >
                      <ChevronDown />
                    </View>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '500',
                        color: '#211F26',
                        fontFamily: 'Inter',
                      }}
                    >
                      Ride {numStops} stop{numStops !== 1 ? 's' : ''} ({combinedStep.duration} mins)
                    </Text>
                  </Pressable>

                  {/* Expanded Stops List - Using LTA API */}
                  <IntermediateStops 
                    step={step} 
                    serviceNo={lineName} 
                    isExpanded={isExpanded} 
                  />
                </>
              )}
            </View>

            {/* End Bus Stop */}
            <View
              style={{
                alignSelf: 'stretch',
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '500',
                  color: '#211F26',
                }}
              >
                {alightingStop}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {stepIndex < stepCount - 1 && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 20,
            paddingLeft: 9,
            height: 16,
            justifyContent: 'center',
            marginVertical: 8,
          }}
        >
          <DotDivider />
          <View
            style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }}
          />
        </View>
      )}
    </React.Fragment>
  );
};
