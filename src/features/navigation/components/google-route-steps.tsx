import { formatTime, type Route } from '@/api';
import { Text, View } from '@/components/ui';

import type { RouteIssue, SetState } from '../types';
import { renderStepList } from './google-step-list';
import { DotDivider, MapPin, NavigationArrow } from './icons';

export function GoogleRouteSteps({
  routes,
  isLoadingRoutes,
  routeError,
  originName,
  currentDestination,
  expandedSteps,
  setExpandedSteps,
}: {
  routes: Route[];
  isLoadingRoutes: boolean;
  routeError: RouteIssue | null;
  originName: string;
  currentDestination: string;
  expandedSteps: Record<number, boolean>;
  setExpandedSteps: SetState<Record<number, boolean>>;
}) {
  return (
    <>
      {/* Step 1: Origin location */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <NavigationArrow />
          <Text
            style={{
              fontSize: 16,
              fontWeight: '500',
              color: '#211F26',
            }}
          >
            {originName}
          </Text>
        </View>
        <Text style={{ fontSize: 14, color: '#09090B' }}>
          {routes[0].legs[0]?.steps?.[0]?.transitDetails?.stopDetails?.departureTime
            ? formatTime(routes[0].legs[0].steps[0].transitDetails.stopDetails.departureTime)
            : ''}
        </Text>
      </View>

      {/* Connecting line */}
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

      {/* Map through route steps */}
      {!isLoadingRoutes && !routeError && routes.length > 0 && routes[0].legs?.[0]?.steps && (
        <>
          {renderStepList(routes[0].legs[0].steps, currentDestination, expandedSteps, setExpandedSteps)}
        </>
      )}

      {/* Final Destination */}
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

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <MapPin />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '500',
                  color: '#211F26',
                }}
              >
                {currentDestination}
              </Text>
            </View>
            <Text style={{ fontSize: 14, color: '#09090B' }}>
              {routes[0].legs?.[0]?.steps?.[routes[0].legs[0].steps.length - 1]?.transitDetails?.stopDetails?.arrivalTime
                ? formatTime(routes[0].legs[0].steps[routes[0].legs[0].steps.length - 1].transitDetails?.stopDetails?.arrivalTime!)
                : ''}
            </Text>
          </View>
    </>
  );
}
