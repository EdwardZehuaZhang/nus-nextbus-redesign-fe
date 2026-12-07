import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

/**
 * Native-style User Location Marker with heading arrow
 * Mimics the iOS blue dot with direction indicator
 */
export const UserLocationMarker: React.FC<{
  heading?: number | null;
}> = ({ heading }) => {
  const size = 40;
  const hasHeading = heading !== null && heading !== undefined && !isNaN(heading);
  const rotation = hasHeading ? heading : 0;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Outer pulsing circle (light blue) */}
        <Circle 
          cx={size / 2} 
          cy={size / 2} 
          r={size / 2 - 2} 
          fill="#4A90E2" 
          opacity="0.3"
        />
        
        {/* Inner blue dot */}
        <Circle 
          cx={size / 2} 
          cy={size / 2} 
          r={9} 
          fill="#007AFF" 
          stroke="white" 
          strokeWidth="2.5"
        />
        
        {/* Direction arrow (only if heading available) */}
        {hasHeading && (
          <G
            origin={`${size / 2}, ${size / 2}`}
            rotation={rotation}
          >
            <Path
              d={`M ${size / 2} 6 L ${size / 2 + 4} ${size / 2 - 2} L ${size / 2} ${size / 2 - 6} L ${size / 2 - 4} ${size / 2 - 2} Z`}
              fill="white"
            />
          </G>
        )}
      </Svg>
    </View>
  );
};
