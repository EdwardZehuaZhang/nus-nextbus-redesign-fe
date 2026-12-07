import React from 'react';
import { View } from 'react-native';
import { Marker } from 'react-native-maps';

import { BusMarkerIcon } from '@/components/bus-marker-icon.native';

export interface LiveBusMarkerProps {
  markerKey: string;
  coordinate: { latitude: number; longitude: number };
  color: string;
  flipHorizontal: boolean;
  arrowRotation: number;
}

// Live bus marker with tracksViewChanges pulse to ensure SVG rotation updates render
export const LiveBusMarker = React.memo<LiveBusMarkerProps>(({ markerKey, coordinate, color, flipHorizontal, arrowRotation }) => {
  const [trackChanges, setTrackChanges] = React.useState(true);
  const prevRotationRef = React.useRef(arrowRotation);
  const prevFlipRef = React.useRef(flipHorizontal);
  const prevColorRef = React.useRef(color);

  React.useEffect(() => {
    const t = setTimeout(() => setTrackChanges(false), 250);
    return () => clearTimeout(t);
  }, []);

  React.useEffect(() => {
    if (
      prevRotationRef.current !== arrowRotation ||
      prevFlipRef.current !== flipHorizontal ||
      prevColorRef.current !== color
    ) {
      setTrackChanges(true);
      const t = setTimeout(() => setTrackChanges(false), 250);
      prevRotationRef.current = arrowRotation;
      prevFlipRef.current = flipHorizontal;
      prevColorRef.current = color;
      return () => clearTimeout(t);
    }
  }, [arrowRotation, flipHorizontal, color]);

  return (
    <Marker
      key={markerKey}
      coordinate={coordinate}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={trackChanges}
      zIndex={100}
    >
      <View
        style={{
          width: 28,
          height: 28,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <BusMarkerIcon
          color={color}
          flipHorizontal={flipHorizontal}
          arrowRotation={arrowRotation}
        />
      </View>
    </Marker>
  );
});

LiveBusMarker.displayName = 'LiveBusMarker';
