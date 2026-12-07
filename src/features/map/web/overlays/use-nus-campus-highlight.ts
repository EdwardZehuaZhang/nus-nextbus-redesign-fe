import React from 'react';

import { useCampusOverlayRefs } from '@/features/map/web/overlays/use-campus-overlay-refs';
import { useCampusOverlayVisibility } from '@/features/map/web/overlays/use-campus-overlay-visibility';
import { useCampusOverlaysInit } from '@/features/map/web/overlays/use-campus-overlays-init';

// Hook to add NUS campus border and bus routes
export const useNUSCampusHighlight = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  isMapLoaded: boolean,
  showD1Route: boolean = false,
  showAcademicOverlays: boolean = false,
  showResidences: boolean = false
) => {
  const refs = useCampusOverlayRefs();
  useCampusOverlaysInit(mapRef, isMapLoaded, showResidences, refs);
  useCampusOverlayVisibility(
    mapRef,
    isMapLoaded,
    showD1Route,
    showAcademicOverlays,
    showResidences,
    refs
  );
};
