import React from 'react';
import { Marker, type MarkerPressEvent } from 'react-native-maps';

export interface BusStopLabelProps {
  stop: any;
  isLabelVisible: boolean;
  isLabelClickable: boolean;
  labelColor: string;
  currentZoom: number;
  onPress: (e: MarkerPressEvent) => void;
  shouldLabelBelow: boolean;
  markerId?: string;
}

// Crash-safe label rendering strategy:
// - Uses pre-rendered SVG images via Marker's image prop to bypass bitmap width constraint
// - On New Architecture (Fabric), SizeReportingShadowNode doesn't work, locking bitmap to 100px
// - By providing an image prop instead of child views, we get full-width labels
export const BusStopLabelMarker = React.memo<BusStopLabelProps & { imageUri?: string }>(({
  stop,
  isLabelVisible,
  isLabelClickable,
  labelColor,
  currentZoom,
  onPress,
  shouldLabelBelow,
  markerId,
  imageUri,
}) => {
  const labelOffsetLat = shouldLabelBelow ? -0.0001 : 0.0001;

  return (
    <Marker
      key={`bus-stop-label-${stop.name}`}
      identifier={markerId}
      coordinate={{
        latitude: stop.latitude + labelOffsetLat,
        longitude: stop.longitude,
      }}
      anchor={{ x: 0.5, y: shouldLabelBelow ? 0 : 1 }}
      tracksViewChanges={false}
      opacity={isLabelVisible ? 1 : 0}
      onPress={isLabelClickable ? onPress : undefined}
      onSelect={isLabelClickable ? onPress : undefined}
      zIndex={60}
      image={imageUri ? { uri: imageUri } : undefined}
    />
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.isLabelVisible === nextProps.isLabelVisible &&
    prevProps.imageUri === nextProps.imageUri &&
    prevProps.shouldLabelBelow === nextProps.shouldLabelBelow &&
    prevProps.stop.latitude === nextProps.stop.latitude &&
    prevProps.stop.longitude === nextProps.stop.longitude &&
    prevProps.stop.name === nextProps.stop.name
  );
});

BusStopLabelMarker.displayName = 'BusStopLabelMarker';
