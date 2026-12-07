import React from 'react';

import { ACADEMIC_AREA_LABELS, RESIDENCE_LABELS } from '@/lib/map-boundaries';

import { getLabelSizeByZoomBucket } from '../utils/scale';
import { AreaLabelMarker } from './area-label-marker';

/**
 * Academic Area Labels - Visible at zoom 15+ (hidden at zoom 14 with key bus stops)
 */
export function AcademicAreaLabelMarkers({
  shouldShowAcademic,
  currentZoom,
  labelZoom,
  labelImages,
}: {
  shouldShowAcademic: boolean;
  currentZoom: number;
  labelZoom: number;
  labelImages: Record<string, string>;
}) {
  return (
    <>
      {/* Academic Area Labels - Visible at zoom 15+ (hidden at zoom 14 with key bus stops) */}
      {ACADEMIC_AREA_LABELS.map((area) => {
        const isVisible = shouldShowAcademic && currentZoom > 14;
        const areaLabelId = `area-${area.name}-${area.color}-${getLabelSizeByZoomBucket(labelZoom).zoomBucket}`;
        return (
          <AreaLabelMarker
            key={`academic-label-${area.name}`}
            markerId={`academic:${area.name}`}
            areaName={area.name}
            position={area.position}
            color={area.color}
            isVisible={isVisible}
            currentZoom={labelZoom}
            imageUri={labelImages[areaLabelId]}
          />
        );
      })}
    </>
  );
}

/**
 * Residence Hall Labels - Visible at zoom 17+ only when bus stops are shown
 */
export function ResidenceAreaLabelMarkers({
  shouldShowResidences,
  currentZoom,
  labelZoom,
  labelImages,
}: {
  shouldShowResidences: boolean;
  currentZoom: number;
  labelZoom: number;
  labelImages: Record<string, string>;
}) {
  return (
    <>
      {/* Residence Hall Labels - Visible at zoom 17+ only when bus stops are shown */}
      {RESIDENCE_LABELS.map((area) => {
        const isVisible = shouldShowResidences && currentZoom >= 17;
        const areaLabelId = `area-${area.name}-${area.color}-${getLabelSizeByZoomBucket(labelZoom).zoomBucket}`;
        return (
          <AreaLabelMarker
            key={`residence-label-${area.name}`}
            markerId={`residence:${area.name}`}
            areaName={area.name}
            position={area.position}
            color={area.color}
            isVisible={isVisible}
            currentZoom={labelZoom}
            imageUri={labelImages[areaLabelId]}
          />
        );
      })}
    </>
  );
}
