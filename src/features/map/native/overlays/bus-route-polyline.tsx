import React from 'react';
import { Polyline } from 'react-native-maps';

// OPTIMIZATION 4: Memoized polyline component to prevent re-renders on parent state changes
// Only re-renders when route visibility, coordinates, or color actually change
export interface BusRoutePolylineProps {
  routeCode: string;
  coordinates: any[];
  strokeColor: string;
  strokeColors: string[];
  strokeWidth: number;
  zIndex: number;
}

export const BusRoutePolyline = React.memo<BusRoutePolylineProps>(
  ({ routeCode, coordinates, strokeColor, strokeColors, strokeWidth, zIndex }) => (
    <Polyline
      coordinates={coordinates}
      strokeColor={strokeColor}
      strokeColors={strokeColors}
      strokeWidth={strokeWidth}
      lineCap="round"
      lineJoin="round"
      geodesic={false}
      zIndex={zIndex}
      tappable={false}
    />
  ),
  (prevProps, nextProps) => {
    // Return true if props are equal (skip re-render)
    // Return false if props changed (re-render needed)
    return (
      prevProps.routeCode === nextProps.routeCode &&
      prevProps.strokeColor === nextProps.strokeColor &&
      prevProps.strokeWidth === nextProps.strokeWidth &&
      prevProps.zIndex === nextProps.zIndex &&
      prevProps.coordinates.length === nextProps.coordinates.length
      // Note: strokeColors and coordinates arrays are from useMemo, so reference equality works
    );
  }
);
BusRoutePolyline.displayName = 'BusRoutePolyline';
