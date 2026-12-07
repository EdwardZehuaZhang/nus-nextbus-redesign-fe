import React from 'react';
import { Marker } from 'react-native-maps';

/**
 * Area label marker component for rendering academic and residence area labels
 * Uses pre-rendered SVG images via Marker's image prop (same approach as BusStopLabelMarker)
 */
export interface AreaLabelMarkerProps {
  areaName: string;
  position: { latitude: number; longitude: number };
  color: string;
  isVisible: boolean;
  currentZoom: number;
  markerId: string;
  imageUri?: string;
}

export const AreaLabelMarker = React.memo<AreaLabelMarkerProps>(({
  areaName,
  position,
  color,
  isVisible,
  currentZoom,
  markerId,
  imageUri,
}) => {
  const safeMarkerId = React.useMemo(
    () => markerId.replace(/\s+/g, '-'),
    [markerId]
  );

  return (
    <Marker
      key={`area-label-${safeMarkerId}`}
      identifier={safeMarkerId}
      coordinate={position}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={false}
      opacity={isVisible ? 1 : 0}
      zIndex={markerId.startsWith('residence:') || markerId.startsWith('academic:') ? 5 : 55}
      image={imageUri ? { uri: imageUri } : undefined}
    />
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.isVisible === nextProps.isVisible &&
    prevProps.imageUri === nextProps.imageUri &&
    prevProps.position.latitude === nextProps.position.latitude &&
    prevProps.position.longitude === nextProps.position.longitude &&
    prevProps.areaName === nextProps.areaName
  );
});

AreaLabelMarker.displayName = 'AreaLabelMarker';
