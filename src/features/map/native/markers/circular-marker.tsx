import { Barbell, BowlFood, Printer, Racquet, Waves } from 'phosphor-react-native';
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { getCanteenColor } from '@/data/canteens';
import { getSportsFacilityColor } from '@/data/sports-facilities';

/**
 * Circular marker for sports facilities, printers, and canteens (smaller than landmarks)
 * 30x30px base size with colored circle and white icon
 */
export const CircularMarker: React.FC<{
  type: 'gym' | 'swimming' | 'badminton' | 'printer' | 'canteen';
  scale: number;
  isDimmed?: boolean;
}> = ({ type, scale, isDimmed = false }) => {
  const dimmedColor = '#D1D5DB';
  const color = isDimmed
    ? dimmedColor
    : type === 'printer'
      ? '#FF8C00'
      : type === 'canteen'
        ? getCanteenColor()
        : getSportsFacilityColor(type);
  const size = 30 * scale;
  
  // Darker border color (30% darker)
  const darkerColor = color.replace(/^#/, '');
  const r = parseInt(darkerColor.substring(0, 2), 16);
  const g = parseInt(darkerColor.substring(2, 4), 16);
  const b = parseInt(darkerColor.substring(4, 6), 16);
  const borderColor = `#${Math.round(r * 0.7).toString(16).padStart(2, '0')}${Math.round(g * 0.7).toString(16).padStart(2, '0')}${Math.round(b * 0.7).toString(16).padStart(2, '0')}`;

  // Select the appropriate icon component
  const IconComponent = {
    gym: Barbell,
    swimming: Waves,
    badminton: Racquet,
    printer: Printer,
    canteen: BowlFood,
  }[type];

  const iconSize = 16; // Fixed size in viewBox units, no scaling

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 30 30">
        {/* White background circle */}
        <Circle cx="15" cy="15" r="13" fill="white" stroke={borderColor} strokeWidth="2.5" />
        {/* Colored circle */}
        <Circle cx="15" cy="15" r="10.5" fill={color} />
        {/* Icon */}
        <G transform={`translate(${15 - iconSize / 2}, ${15 - iconSize / 2})`}>
          <IconComponent size={iconSize} color="white" weight="fill" />
        </G>
      </Svg>
    </View>
  );
};
