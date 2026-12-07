import { BookOpen, Bus, FirstAid, Printer, Subway } from 'phosphor-react-native';
import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { getLandmarkColor } from '../utils/colors';

/**
 * Pin marker component with icon inside - matches web version exactly
 */
export const PinMarker: React.FC<{
  type: 'hospital' | 'mrt' | 'library' | 'bus-terminal' | 'printer';
  scale: number;
}> = ({ type, scale }) => {
  const color = getLandmarkColor(type);
  const width = 40 * scale;
  const height = 52 * scale;
  // IMPORTANT: Keep icon sizing/positioning in viewBox units.
  // The outer SVG already scales via its `width/height`, so multiplying by `scale`
  // here would effectively apply scale twice and make icons look tiny/misaligned.
  // Match the web marker glyph sizing (see `createPinMarkerWithIcon`).
  const iconSize = 24;
  const iconTranslateX = 20 - iconSize / 2;
  const iconTranslateY = 20 - iconSize / 2;

  // Select the appropriate icon component
  const IconComponent = {
    hospital: FirstAid,
    mrt: Subway,
    library: BookOpen,
    'bus-terminal': Bus,
    printer: Printer,
  }[type];

  return (
    <View
      style={{
        width,
        height,
        alignItems: 'center',
        justifyContent: 'flex-start',
      }}
    >
      <Svg width={width} height={height} viewBox="0 0 40 52">
        {/* Pin shape */}
        <Path
          d="M20 0C9 0 0 9 0 20C0 35 20 52 20 52C20 52 40 35 40 20C40 9 31 0 20 0Z"
          fill={color}
        />
        {/* Icon inside the pin */}
        <G transform={`translate(${iconTranslateX}, ${iconTranslateY})`}>
          <IconComponent size={iconSize} color="white" weight="fill" />
        </G>
      </Svg>
    </View>
  );
};
