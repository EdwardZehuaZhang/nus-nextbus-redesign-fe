import React from 'react';
import { View } from 'react-native';
import { Marker, type MarkerPressEvent } from 'react-native-maps';

export interface BusStopCircleProps {
  stop: any;
  isVisible: boolean;
  isClickable: boolean;
  circleColor: string;
  onPress: (e: MarkerPressEvent) => void;
  markerId?: string;
}

// Crash-safe circle rendering strategy:
// - Stable keys (no color in key)
// - Short tracksViewChanges pulse when color/visibility changes
export const BusStopCircleMarker = React.memo<BusStopCircleProps>(({
  stop,
  isVisible,
  isClickable,
  circleColor,
  onPress,
  markerId,
}) => {
  const [trackChanges, setTrackChanges] = React.useState(false);
  const prevColorRef = React.useRef(circleColor);
  const prevVisibleRef = React.useRef(isVisible);

  React.useEffect(() => {
    if (prevColorRef.current !== circleColor || prevVisibleRef.current !== isVisible) {
      setTrackChanges(true);
      const t = setTimeout(() => setTrackChanges(false), 250);
      prevColorRef.current = circleColor;
      prevVisibleRef.current = isVisible;
      return () => clearTimeout(t);
    }
  }, [circleColor, isVisible]);

  return (
    <Marker
      key={`bus-stop-circle-${stop.name}`}
      identifier={markerId}
      coordinate={{
        latitude: stop.latitude,
        longitude: stop.longitude,
      }}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={trackChanges}
      opacity={isVisible ? 1 : 0}
      onPress={isClickable ? onPress : undefined}
      onSelect={isClickable ? onPress : undefined}
      zIndex={50}
    >
      <View
        style={{
          width: 8,
          height: 8,
          backgroundColor: circleColor,
          borderRadius: 4,
          borderWidth: 2,
          borderColor: '#FFFFFF',
        }}
      />
    </Marker>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.isVisible === nextProps.isVisible &&
    prevProps.circleColor === nextProps.circleColor &&
    prevProps.stop.latitude === nextProps.stop.latitude &&
    prevProps.stop.longitude === nextProps.stop.longitude &&
    prevProps.stop.name === nextProps.stop.name
  );
});

BusStopCircleMarker.displayName = 'BusStopCircleMarker';
