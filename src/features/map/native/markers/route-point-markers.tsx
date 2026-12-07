import React from 'react';
import { Marker, type MarkerPressEvent } from 'react-native-maps';

import type { LatLng } from '@/api/google-maps';
import type { LocationCoords } from '@/lib/hooks/use-location';

import { UserLocationMarker } from './user-location-marker';

/**
 * User location, origin, waypoint and destination markers
 */
export function RoutePointMarkers({
  userLocation,
  origin,
  showOriginMarker,
  waypoints,
  destination,
  handleOriginPress,
  handleWaypointPress,
  handleDestinationPress,
}: {
  userLocation: LocationCoords | null;
  origin: LatLng | undefined;
  showOriginMarker: boolean;
  waypoints: LatLng[];
  destination: LatLng | undefined;
  handleOriginPress: (e: MarkerPressEvent) => void;
  handleWaypointPress: (index: number) => (e: MarkerPressEvent) => void;
  handleDestinationPress: (e: MarkerPressEvent) => void;
}) {
  return (
    <>
      {/* Custom User Location Marker - Shows with heading if available */}
      {userLocation &&
        typeof userLocation.latitude === 'number' &&
        typeof userLocation.longitude === 'number' &&
        !isNaN(userLocation.latitude) &&
        !isNaN(userLocation.longitude) && (
          <Marker
            key="custom-user-location"
            coordinate={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            flat={true}
            zIndex={1000}
          >
            <UserLocationMarker heading={userLocation.heading} />
          </Marker>
        )}
      
      {/* Origin Marker - ALWAYS MOUNTED to prevent Android MapView child reordering reset */}
      <Marker
        key="origin"
        identifier="origin"
        coordinate={origin ? { latitude: origin.lat, longitude: origin.lng } : { latitude: 0, longitude: 0 }}
        pinColor="#274F9C"
        opacity={origin && showOriginMarker ? 1 : 0}
        onPress={handleOriginPress}
        onSelect={(e) => handleOriginPress(e as MarkerPressEvent)}
      />
      {/* Waypoint Markers */}
      {waypoints.map((waypoint, index) => (
        <Marker
          key={`waypoint-${index}`}
          identifier={`waypoint:${index}`}
          coordinate={{ latitude: waypoint.lat, longitude: waypoint.lng }}
          pinColor="#FF8C00"
          onPress={handleWaypointPress(index)}
          onSelect={(e) => handleWaypointPress(index)(e as MarkerPressEvent)}
        />
      ))}
      {/* Destination Marker - ALWAYS MOUNTED to prevent Android MapView child reordering reset */}
      <Marker
        key="destination"
        identifier="destination"
        coordinate={destination ? { latitude: destination.lat, longitude: destination.lng } : { latitude: 0, longitude: 0 }}
        pinColor="#D32F2F"
        opacity={destination ? 1 : 0}
        onPress={handleDestinationPress}
        onSelect={(e) => handleDestinationPress(e as MarkerPressEvent)}
      />
    </>
  );
}
