import React from 'react';
import { Polyline } from 'react-native-maps';

import type { buildConnectorSegments } from '../utils/connector-segments';
import type { buildTransitSegments } from '../utils/transit-segments';

export function RoutePolylines({
  connectorSegments,
  transitSegments,
  routeCoordinates,
}: {
  connectorSegments: ReturnType<typeof buildConnectorSegments>;
  transitSegments: ReturnType<typeof buildTransitSegments>;
  routeCoordinates: { latitude: number; longitude: number }[];
}) {
  return (
    <>
      {/* Connector Dotted Lines - ALWAYS MOUNT fixed slots to prevent Android child count changes */}
      <Polyline
        key="connector-origin-to-route"
        coordinates={connectorSegments[0]?.coordinates ?? [{ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 0 }]}
        strokeColor={connectorSegments[0]?.strokeColor ?? 'transparent'}
        strokeWidth={connectorSegments[0] ? connectorSegments[0].strokeWidth : 0}
        lineCap="round"
        lineJoin="round"
        lineDashPattern={connectorSegments[0]?.lineDashPattern}
        zIndex={connectorSegments[0]?.zIndex ?? 10}
      />
      <Polyline
        key="connector-route-to-dest"
        coordinates={connectorSegments[1]?.coordinates ?? [{ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 0 }]}
        strokeColor={connectorSegments[1]?.strokeColor ?? 'transparent'}
        strokeWidth={connectorSegments[1] ? connectorSegments[1].strokeWidth : 0}
        lineCap="round"
        lineJoin="round"
        lineDashPattern={connectorSegments[1]?.lineDashPattern}
        zIndex={connectorSegments[1]?.zIndex ?? 10}
      />
      {/* Transit/Internal Route Segments - ALWAYS MOUNT fixed slots for up to 10 segments
          to prevent Android MapView camera reset on child insertion */}
      {Array.from({ length: 10 }, (_, idx) => {
        const seg = transitSegments[idx];
        return (
          <Polyline
            key={`transit-segment-${idx}`}
            coordinates={seg?.coordinates ?? [{ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 0 }]}
            strokeColor={seg?.strokeColor ?? 'transparent'}
            strokeColors={seg?.strokeColorArray}
            strokeWidth={seg ? seg.strokeWidth : 0}
            lineCap="round"
            lineJoin="round"
            lineDashPattern={seg?.lineDashPattern}
            zIndex={seg?.zIndex ?? 20}
          />
        );
      })}

      {/* Fallback route polyline - ALWAYS MOUNTED, visibility via strokeWidth */}
      <Polyline
        key="fallback-route-polyline"
        coordinates={routeCoordinates.length > 0 ? routeCoordinates : [{ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 0 }]}
        strokeColor="#274F9C"
        strokeWidth={transitSegments.length === 0 && routeCoordinates.length > 0 ? 4 : 0}
        lineCap="round"
        lineJoin="round"
      />
    </>
  );
}
