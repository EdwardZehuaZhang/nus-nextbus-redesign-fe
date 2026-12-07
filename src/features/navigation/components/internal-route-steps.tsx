import { Text, View } from '@/components/ui';
import type { InternalBusRoute } from '@/lib/route-finding';

import type { SetState } from '../types';
import { DotDivider, MapPin, NavigationArrow, PersonIcon } from './icons';
import { InternalBusStep } from './internal-bus-step';

export function InternalRouteSteps({
  bestInternalRoute,
  originName,
  currentDestination,
  showIntermediateStops,
  setShowIntermediateStops,
}: {
  bestInternalRoute: InternalBusRoute;
  originName: string;
  currentDestination: string;
  showIntermediateStops: boolean;
  setShowIntermediateStops: SetState<boolean>;
}) {
  return (
    <>
      {/* Step 1: Origin location - SAME FORMAT AS GOOGLE MAPS */}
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
          {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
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
        <View style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }} />
      </View>

      {/* Walking step to bus stop - SAME FORMAT AS GOOGLE MAPS */}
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
          <PersonIcon />
          <Text
            style={{
              fontSize: 16,
              fontWeight: '500',
              color: '#211F26',
            }}
          >
            Walk {Math.ceil(bestInternalRoute.walkToStopTime / 60)} min{Math.ceil(bestInternalRoute.walkToStopTime / 60) !== 1 ? 's' : ''}
          </Text>
        </View>
        <Text style={{ fontSize: 14, color: '#09090B' }} />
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
        <View style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }} />
      </View>

      {/* Bus transit step - SAME FORMAT AS GOOGLE MAPS */}
      <InternalBusStep
        bestInternalRoute={bestInternalRoute}
        showIntermediateStops={showIntermediateStops}
        setShowIntermediateStops={setShowIntermediateStops}
      />

      {/* Connecting line before walking */}
      {bestInternalRoute.walkFromStopTime > 0 && (
        <>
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
            <View style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }} />
          </View>

          {/* Walking step from bus stop */}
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
              <PersonIcon />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '500',
                  color: '#211F26',
                }}
              >
                Walk {Math.ceil(bestInternalRoute.walkFromStopTime / 60)} min{Math.ceil(bestInternalRoute.walkFromStopTime / 60) !== 1 ? 's' : ''}
              </Text>
            </View>
            <Text style={{ fontSize: 14, color: '#09090B' }} />
          </View>
        </>
      )}

      {/* Connecting line before destination */}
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
        <View style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }} />
      </View>

      {/* Final Destination - SAME FORMAT AS GOOGLE MAPS */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <MapPin />
          <Text style={{ fontSize: 16, fontWeight: '500', color: '#211F26' }}>
            {currentDestination}
          </Text>
        </View>
        <Text style={{ fontSize: 14, color: '#09090B' }}>
          {new Date(Date.now() + bestInternalRoute.totalTime * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
        </Text>
      </View>
    </>
  );
}
