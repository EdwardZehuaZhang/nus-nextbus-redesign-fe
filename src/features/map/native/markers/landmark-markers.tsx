import React from 'react';
import { Marker, type MarkerPressEvent } from 'react-native-maps';

import { NUS_LANDMARKS } from '@/components/landmark-marker-icons';

import { getLandmarkScale } from '../utils/scale';
import { PinMarker } from './pin-marker';

export function LandmarkMarkers({
  effectiveZoomLevel,
  currentZoom,
  shouldShowLandmarks,
  handleLandmarkPress,
}: {
  effectiveZoomLevel: number;
  currentZoom: number;
  shouldShowLandmarks: boolean;
  handleLandmarkPress: (landmark: (typeof NUS_LANDMARKS)[0]) => (e: MarkerPressEvent) => void;
}) {
  return (
    <>
      {/* Landmark Markers - Rendered LAST to ensure highest priority for tap capture (z-index 70) */}
      {NUS_LANDMARKS.map((landmark, index) => {
        const scale = getLandmarkScale(effectiveZoomLevel > 0 ? effectiveZoomLevel : currentZoom);

        return (
          <Marker
            key={`landmark-${index}`}
            identifier={`landmark:${index}`}
            coordinate={{
              latitude: landmark.coordinates.lat,
              longitude: landmark.coordinates.lng,
            }}
            anchor={{ x: 0.5, y: 1 }}
            tracksViewChanges={false}
            opacity={shouldShowLandmarks ? 1 : 0}
            onPress={handleLandmarkPress(landmark)}
            onSelect={(e) => handleLandmarkPress(landmark)(e as MarkerPressEvent)}
            zIndex={70}
          >
            <PinMarker type={landmark.type} scale={scale} />
          </Marker>
        );
      })}
    </>
  );
}
