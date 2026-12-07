import { getTransitLineColor } from '@/lib/transit-colors';

import type { InteractiveMapProps } from '../types';
import { hexToRgba } from './colors';
import { tryDecodePolyline } from './polyline';

// Build segment polylines for transit routes (Google steps) or internal routes
export const buildTransitSegments = (
  internalRoutePolylines: InteractiveMapProps['internalRoutePolylines'],
  routeSteps: InteractiveMapProps['routeSteps']
) => {
  if (internalRoutePolylines) {
    const toStop = (internalRoutePolylines.walkToStop || [])
      .filter((p) => p && typeof p.lat === 'number' && typeof p.lng === 'number')
      .map((p) => ({
        latitude: p.lat,
        longitude: p.lng,
      }));
    const busSeg = (internalRoutePolylines.busSegment || [])
      .filter((p) => p && typeof p.lat === 'number' && typeof p.lng === 'number')
      .map((p) => ({
        latitude: p.lat,
        longitude: p.lng,
      }));
    const fromStop = (internalRoutePolylines.walkFromStop || [])
      .filter((p) => p && typeof p.lat === 'number' && typeof p.lng === 'number')
      .map((p) => ({
        latitude: p.lat,
        longitude: p.lng,
      }));

    const walkColor = '#274F9C';
    const busColor = internalRoutePolylines.busRouteColor || '#274F9C';

    return [
      toStop.length > 1
        ? {
            key: 'walk-to-stop',
            coordinates: toStop,
            strokeColor: hexToRgba(walkColor, 0.9),
            strokeColorArray: toStop.map(() => hexToRgba(walkColor, 0.9)),
            strokeWidth: 4,
            lineDashPattern: [6, 6],
            zIndex: 30,
          }
        : null,
      busSeg.length > 1
        ? {
            key: 'bus-segment',
            coordinates: busSeg,
            strokeColor: hexToRgba(busColor, 1),
            strokeColorArray: busSeg.map(() => hexToRgba(busColor, 1)),
            strokeWidth: 5,
            zIndex: 35,
          }
        : null,
      fromStop.length > 1
        ? {
            key: 'walk-from-stop',
            coordinates: fromStop,
            strokeColor: hexToRgba(walkColor, 0.9),
            strokeColorArray: fromStop.map(() => hexToRgba(walkColor, 0.9)),
            strokeWidth: 4,
            lineDashPattern: [6, 6],
            zIndex: 30,
          }
        : null,
    ].filter(Boolean) as any[];
  }

  if (routeSteps && routeSteps.length > 0) {
    return routeSteps
      .map((step: any, idx: number) => {
        if (!step?.polyline?.encodedPolyline) return null;
        const coordinates = tryDecodePolyline(step.polyline.encodedPolyline);
        if (coordinates.length < 2) return null;

        let strokeColor = '#9CA3AF';
        let lineDashPattern: number[] | undefined;
        let zIndex = 20;

        if (step.travelMode === 'TRANSIT' && step.transitDetails) {
          const lineName =
            step.transitDetails?.transitLine?.nameShort ||
            step.transitDetails?.transitLine?.name;
          const apiColor = step.transitDetails?.transitLine?.color;
          if (apiColor) {
            strokeColor = apiColor.startsWith('#') ? apiColor : `#${apiColor}`;
          } else {
            strokeColor = getTransitLineColor(lineName);
          }
          zIndex = 25;
        } else if (step.travelMode === 'WALK') {
          strokeColor = '#274F9C';
          lineDashPattern = [6, 6];
          zIndex = 15;
        }

        // Convert hex to RGBA for proper rendering on React Native Maps
        const rgbaColor = hexToRgba(strokeColor, 1);

        return {
          key: `step-${idx}`,
          coordinates,
          strokeColor: rgbaColor,
          strokeColorArray: coordinates.map(() => rgbaColor),
          strokeWidth: 4,
          lineDashPattern,
          zIndex,
        };
      })
      .filter(Boolean) as any[];
  }

  return [];
};
