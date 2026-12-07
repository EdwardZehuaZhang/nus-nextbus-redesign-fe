import React from 'react';

import { calculateBearing, findNextCheckpoint } from '@/lib/bus-direction';

import { createBearingCacheKey } from '../utils/bearing';
import { LiveBusMarker } from './live-bus-marker';

/**
 * Live Bus Location Markers - Using SVG icons matching web version
 */
export function LiveBusMarkers({
  effectiveActiveRoute,
  activeBuses,
  checkpoints,
  routeColor,
  bearingCacheRef,
}: {
  effectiveActiveRoute: string | null;
  activeBuses: any[];
  checkpoints: any[];
  routeColor: string;
  bearingCacheRef: React.RefObject<Map<string, number>>;
}) {
  return (
    <>
      {/* Live Bus Location Markers - Using SVG icons matching web version */}
      {effectiveActiveRoute && activeBuses.map((bus: any, idx: number) => {
        if (!bus.lat || !bus.lng) return null;

        // Determine arrow rotation
        const rawDirection = bus.direction as number;
        const hasHeading = typeof rawDirection === 'number' && rawDirection > 2;
        let bearing = 0; // Default to pointing right (East)
        let arrowRotation = 0;
        let flipHorizontal = false;

        if (hasHeading) {
          // If API provides heading in degrees, use it directly
          arrowRotation = rawDirection - 90;
        } else {
          // Otherwise, calculate bearing using checkpoints and direction (1/2)
          const nextCheckpoint = findNextCheckpoint(
            { lat: bus.lat, lng: bus.lng },
            checkpoints,
            bus.direction
          );

          if (nextCheckpoint) {
            const cacheKey = createBearingCacheKey(
              { lat: bus.lat, lng: bus.lng },
              nextCheckpoint
            );

            // Check cache first to avoid recalculating
            if (bearingCacheRef.current.has(cacheKey)) {
              bearing = bearingCacheRef.current.get(cacheKey)!;
            } else {
              // Calculate and cache the bearing
              bearing = calculateBearing(
                { lat: bus.lat, lng: bus.lng },
                nextCheckpoint
              );
              bearingCacheRef.current.set(cacheKey, bearing);
            }
          }

          flipHorizontal = bus.direction === 2;
          arrowRotation = bearing - 90; // Convert bearing to SVG rotation
        }
        // Debug first bus bearing
        if (idx === 0 && effectiveActiveRoute) {
          console.log(
            `🚌 [BUS] Route ${effectiveActiveRoute}: bearing=${bearing.toFixed(1)}°, arrow=${arrowRotation.toFixed(1)}°, dir=${rawDirection}, mode=${hasHeading ? 'heading' : 'checkpoints'}`
          );
        }

        return (
          <LiveBusMarker
            key={`bus-${effectiveActiveRoute || 'none'}-${bus.veh_plate || idx}`}
            markerKey={`bus-${effectiveActiveRoute || 'none'}-${bus.veh_plate || idx}`}
            coordinate={{
              latitude: bus.lat,
              longitude: bus.lng,
            }}
            color={routeColor}
            flipHorizontal={flipHorizontal}
            arrowRotation={arrowRotation}
          />
        );
      })}
    </>
  );
}
