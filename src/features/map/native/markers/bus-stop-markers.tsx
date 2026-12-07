import React from 'react';
import type { MarkerPressEvent } from 'react-native-maps';

import type { BusStopLabelEntry } from '../hooks/use-bus-stop-labels';
import { getLabelSizeByZoomBucket } from '../utils/scale';
import { BusStopCircleMarker } from './bus-stop-circle-marker';
import { BusStopLabelMarker } from './bus-stop-label-marker';

/**
 * Bus Stop Circle Markers - Blue dots, visible only at zoom 17+ (filtered by route if active)
 */
export function BusStopCircleMarkers({
  allBusStops,
  shouldShowBusStops,
  currentZoom,
  isStopVisibleForActiveRoutes,
  shouldShowStop,
  getBusStopColor,
  handleBusStopPress,
}: {
  allBusStops: any[];
  shouldShowBusStops: boolean | undefined;
  currentZoom: number;
  isStopVisibleForActiveRoutes: (stop: any) => boolean;
  shouldShowStop: (stopName: string) => boolean;
  getBusStopColor: (args: {
    stopName: string;
    stopKey: string;
    stopId: string;
    visibleByRoute: boolean;
  }) => string;
  handleBusStopPress: (stop: any) => (e: MarkerPressEvent) => void;
}) {
  return (
    <>
      {/* Bus Stop Circle Markers - Blue dots, visible only at zoom 17+ (filtered by route if active) */}
      {allBusStops.map((stop: any) => {
        const showCircle = shouldShowBusStops && currentZoom >= 17;
        const visibleByRoute = isStopVisibleForActiveRoutes(stop);
        const visibleByFilter = shouldShowStop(stop.name || stop.ShortName); // Check visibleBusStops
        const isCircleVisible = showCircle && visibleByRoute && visibleByFilter;
        const stopId = stop.name || stop.ShortName || stop.caption;
        const isCircleClickable = isCircleVisible;
        const stopKey = stop.name || stop.ShortName || stop.caption;
        const stopName = stop.ShortName || stop.caption || stop.name;
        const circleColor = getBusStopColor({
          stopName,
          stopKey,
          stopId,
          visibleByRoute,
        });

        return (
          <BusStopCircleMarker
            key={`bus-stop-circle-${stop.name}`}
            markerId={`bus-stop-circle:${stop.name || stop.ShortName || stop.caption}`}
            stop={stop}
            isVisible={isCircleVisible}
            isClickable={isCircleClickable}
            circleColor={circleColor}
            onPress={handleBusStopPress(stop)}
          />
        );
      })}
    </>
  );
}

/**
 * Bus Stop Label Markers - Using pre-rendered images to bypass Marker bitmap width constraint
 */
export function BusStopLabelMarkers({
  busStopLabelProps,
  labelZoom,
  labelImages,
  handleBusStopPress,
}: {
  busStopLabelProps: BusStopLabelEntry[];
  labelZoom: number;
  labelImages: Record<string, string>;
  handleBusStopPress: (stop: any) => (e: MarkerPressEvent) => void;
}) {
  return (
    <>
      {/* Bus Stop Label Markers - Using pre-rendered images to bypass Marker bitmap width constraint */}
      {busStopLabelProps.map((props) => {
        const stopName = props.stop.ShortName || props.stop.caption || props.stop.name;
        const labelId = `${stopName}-${props.labelColor}-${getLabelSizeByZoomBucket(labelZoom).zoomBucket}`;
        return (
          <BusStopLabelMarker
            key={`bus-stop-label-${props.stop.name}`}
            markerId={`bus-stop-label:${props.stop.name || props.stop.ShortName || props.stop.caption}`}
            stop={props.stop}
            isLabelVisible={props.isLabelVisible}
            isLabelClickable={props.isLabelClickable}
            labelColor={props.labelColor}
            currentZoom={labelZoom}
            onPress={handleBusStopPress(props.stop)}
            shouldLabelBelow={props.shouldLabelBelow}
            imageUri={labelImages[labelId]}
          />
        );
      })}
    </>
  );
}
