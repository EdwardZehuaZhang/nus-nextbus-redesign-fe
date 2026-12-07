import React from 'react';
import { View } from 'react-native';

import { ACADEMIC_AREA_LABELS, RESIDENCE_LABELS } from '@/lib/map-boundaries';

import type { BusStopLabelEntry } from '../hooks/use-bus-stop-labels';
import { getLabelSizeByZoomBucket } from '../utils/scale';
import { OffscreenAreaLabelSvg, OffscreenLabelSvg } from './offscreen-label-svg';

/**
 * Off-screen SVG renderer for label images (bus stops + area labels)
 */
export function OffscreenLabels({
  busStopLabelProps,
  labelZoom,
  labelFontSize,
  labelStrokeWidth,
  handleLabelImageReady,
}: {
  busStopLabelProps: BusStopLabelEntry[];
  labelZoom: number;
  labelFontSize: number;
  labelStrokeWidth: number;
  handleLabelImageReady: (id: string, uri: string) => void;
}) {
  return (
    <View style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', overflow: 'hidden', width: 0, height: 0 }}>
      {busStopLabelProps.map((props) => {
        const stopName = props.stop.ShortName || props.stop.caption || props.stop.name;
        const labelId = `${stopName}-${props.labelColor}-${getLabelSizeByZoomBucket(labelZoom).zoomBucket}`;
        return (
          <OffscreenLabelSvg
            key={`offscreen-${props.stop.name}`}
            id={labelId}
            text={stopName}
            fontSize={labelFontSize}
            strokeWidth={labelStrokeWidth}
            color={props.labelColor}
            onImageReady={handleLabelImageReady}
          />
        );
      })}
      {ACADEMIC_AREA_LABELS.map((area) => {
        const areaLabelId = `area-${area.name}-${area.color}-${getLabelSizeByZoomBucket(labelZoom).zoomBucket}`;
        return (
          <OffscreenAreaLabelSvg
            key={`offscreen-academic-${area.name}`}
            id={areaLabelId}
            text={area.name}
            fontSize={labelFontSize}
            strokeWidth={labelStrokeWidth}
            color={area.color}
            onImageReady={handleLabelImageReady}
          />
        );
      })}
      {RESIDENCE_LABELS.map((area) => {
        const areaLabelId = `area-${area.name}-${area.color}-${getLabelSizeByZoomBucket(labelZoom).zoomBucket}`;
        return (
          <OffscreenAreaLabelSvg
            key={`offscreen-residence-${area.name}`}
            id={areaLabelId}
            text={area.name}
            fontSize={labelFontSize}
            strokeWidth={labelStrokeWidth}
            color={area.color}
            onImageReady={handleLabelImageReady}
          />
        );
      })}
    </View>
  );
}
