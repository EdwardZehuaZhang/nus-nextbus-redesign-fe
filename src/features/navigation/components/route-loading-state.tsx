import { ActivityIndicator } from 'react-native';

import { Text, View } from '@/components/ui';

import { DotDivider, MapPin, NavigationArrow } from './icons';

export function RouteLoadingState({
  originName,
  currentDestination,
}: {
  originName: string;
  currentDestination: string;
}) {
  return (
    <>
      {/* Loading message */}
      <View style={{ alignItems: 'center', marginVertical: 0, paddingTop: 12, paddingBottom: 36, gap: 8 }}>
        <ActivityIndicator size="large" color="#274F9C" />
        <Text style={{ fontSize: 16, fontWeight: '600', color: '#211F26', textAlign: 'center' }}>
          Calculating optimal route...
        </Text>
        <Text style={{ fontSize: 14, color: '#737373', textAlign: 'center' }}>
          Finding the best way from {originName} to {currentDestination}
        </Text>
      </View>

      {/* Origin */}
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

      {/* Loading step */}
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
          <View style={{ width: 20, height: 20 }}>
            <ActivityIndicator size="small" color="#274F9C" />
          </View>
          <Text
            style={{
              fontSize: 16,
              fontWeight: '500',
              color: '#737373',
              fontStyle: 'italic',
            }}
          >
            Calculating route...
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

      {/* Destination */}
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
        <Text style={{ fontSize: 14, color: '#09090B' }} />
      </View>
    </>
  );
}
