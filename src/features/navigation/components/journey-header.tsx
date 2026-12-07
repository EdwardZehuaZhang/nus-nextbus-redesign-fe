import type { useRouter } from 'expo-router';

import { durationToMinutes, type Route } from '@/api';
import { Pressable, ScrollView, Text, View } from '@/components/ui';
import { XIcon } from '@/components/ui/icons/x-icon';
import type { InternalBusRoute } from '@/lib/route-finding';

import type { RouteIssue, SetState } from '../types';
import { formatArrivalTime, generateArrivalTimeSlots } from '../utils/arrival-time';
import { ChevronDown } from './icons';

export function JourneyHeader({
  isLoadingRoutes,
  isLoadingInternalRoutes,
  bestInternalRoute,
  routes,
  routeError,
  showArrivalTimeDropdown,
  setShowArrivalTimeDropdown,
  selectedArrivalTime,
  setSelectedArrivalTime,
  router,
}: {
  isLoadingRoutes: boolean;
  isLoadingInternalRoutes: boolean;
  bestInternalRoute: InternalBusRoute | null;
  routes: Route[];
  routeError: RouteIssue | null;
  showArrivalTimeDropdown: boolean;
  setShowArrivalTimeDropdown: SetState<boolean>;
  selectedArrivalTime: Date | null;
  setSelectedArrivalTime: SetState<Date | null>;
  router: ReturnType<typeof useRouter>;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 4,
        paddingBottom: 8,
        marginBottom: 16,
        minHeight: 36, // Ensure enough height for large text
      }}
    >
      <Text
        style={{ 
          fontSize: 24, 
          fontWeight: '500', 
          color: '#211F26',
          lineHeight: 32, // Ensure text doesn't get cut off
        }}
      >
        {isLoadingRoutes || isLoadingInternalRoutes 
          ? '— Mins'
          : bestInternalRoute 
            ? `${Math.ceil(bestInternalRoute.totalTime / 60)} Mins` 
            : routes.length > 0 && routes[0].legs?.[0]?.duration 
              ? `${Math.ceil(durationToMinutes(routes[0].legs[0].duration))} Mins` 
              : routeError
                ? '—'
                : '—'}
      </Text>

      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
      >
        <Pressable
          onPress={(e) => {
            e?.stopPropagation?.();
            setShowArrivalTimeDropdown(!showArrivalTimeDropdown);
          }}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderRadius: 6,
            borderWidth: 1,
            borderColor: '#E5E5E5',
            backgroundColor: '#FFFFFF',
            paddingHorizontal: 12,
            paddingVertical: 8,
            minHeight: 40, // Ensure sufficient height for content
            width: 154,
          }}
        >
          <Text style={{ fontSize: 14, color: '#09090B', lineHeight: 20 }}>
            {selectedArrivalTime 
              ? `Arrive ${formatArrivalTime(selectedArrivalTime)}`
              : 'Leave now'
            }
          </Text>
          <ChevronDown />
        </Pressable>

        {/* Arrival Time Dropdown */}
        {showArrivalTimeDropdown && (
          <Pressable
            onPress={(e) => e?.stopPropagation?.()}
            style={{
              position: 'absolute',
              top: 48,
              left: 0,
              zIndex: 1000,
              backgroundColor: '#FFFFFF',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#E5E5E5',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              elevation: 5,
              width: 154,
              maxHeight: 300,
              overflow: 'hidden',
            }}
          >
            <ScrollView
              style={{ maxHeight: 300 }}
              showsVerticalScrollIndicator={true}
            >
              {/* "Leave now" option */}
              <Pressable
                onPress={() => {
                  setSelectedArrivalTime(null);
                  setShowArrivalTimeDropdown(false);
                }}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: '#E5E5E5',
                  backgroundColor: selectedArrivalTime === null ? '#F4F4F5' : '#FFFFFF',
                }}
              >
                <Text style={{ 
                  fontSize: 14, 
                  color: '#09090B',
                  fontWeight: selectedArrivalTime === null ? '600' : '400'
                }}>
                  Leave now
                </Text>
              </Pressable>

              {/* Time slot options */}
              {generateArrivalTimeSlots().map((timeSlot, index) => (
                <Pressable
                  key={index}
                  onPress={() => {
                    setSelectedArrivalTime(timeSlot);
                    setShowArrivalTimeDropdown(false);
                  }}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    borderBottomWidth: index < 11 ? 1 : 0,
                    borderBottomColor: '#E5E5E5',
                    backgroundColor: selectedArrivalTime?.getTime() === timeSlot.getTime() ? '#F4F4F5' : '#FFFFFF',
                  }}
                >
                  <Text style={{ 
                    fontSize: 14, 
                    color: '#09090B',
                    fontWeight: selectedArrivalTime?.getTime() === timeSlot.getTime() ? '600' : '400'
                  }}>
                    Arrive {formatArrivalTime(timeSlot)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        )}

        <Pressable
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(app)/transit');
            }
          }}
          style={{
            padding: 4,
          }}
        >
          <XIcon width={24} height={24} fill="#09090B" />
        </Pressable>
      </View>
    </View>
  );
}
