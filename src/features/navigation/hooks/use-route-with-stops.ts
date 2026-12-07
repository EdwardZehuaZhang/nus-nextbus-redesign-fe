import polyline from '@mapbox/polyline';
import React, { useEffect } from 'react';

import { getTransitRoute, getWalkingRoute, type Route, type RouteStep, type Waypoint } from '@/api';
import { getBusStationByName } from '@/lib/bus-stations';
import { calculateDistance } from '@/lib/route-finding';

import type { LatLngCoords, LatLngPair, LocationItem, RouteIssue, SetState } from '../types';
import { parseDurationSeconds } from '../utils/duration';
import { isLikelyOfflineError } from '../utils/route-issues';

export const useRouteWithStops = ({
  stopsKey,
  locations,
  effectiveOrigin,
  currentDestination,
  selectedArrivalTime,
  getDestinationCoordinates,
  setRoutes,
  setRouteError,
  setIsLoadingRoutes,
}: {
  stopsKey: string;
  locations: LocationItem[];
  effectiveOrigin: LatLngCoords | null;
  currentDestination: string;
  selectedArrivalTime: Date | null;
  getDestinationCoordinates: (dest: string) => LatLngPair | null;
  setRoutes: SetState<Route[]>;
  setRouteError: SetState<RouteIssue | null>;
  setIsLoadingRoutes: SetState<boolean>;
}) => {
  // Helper: get coordinates for a location name (bus stop)
  const getCoordsForName = React.useCallback((name: string): { lat: number; lng: number } | null => {
    if (!name) return null;
    const stop = getBusStationByName(name);
    if (stop?.coordinates) {
      return { lat: stop.coordinates.latitude, lng: stop.coordinates.longitude };
    }
    return null;
  }, []);

  // Recompute Google routing when intermediate stops are present
  useEffect(() => {
    let cancelled = false;

    const recomputeWithStops = async () => {
      const rawStopKeys = JSON.parse(stopsKey) as string[];
      if (!rawStopKeys || rawStopKeys.length === 0) {
        return;
      }

      const destCoords = getDestinationCoordinates(currentDestination);
      if (!effectiveOrigin || !destCoords) {
        return;
      }
      // Build stops from location entries directly (prefer stored coords; fallback to name lookup)
      const stops = locations
        .filter((l) => l.type === 'stop' && l.text.trim().length > 0)
        .map((l) => ({
          name: l.text.trim(),
          coords: l.coords ?? getCoordsForName(l.text.trim()) ?? null,
        }))
        .filter((s) => !!s.coords) as Array<{ name: string; coords: { lat: number; lng: number } }>;

      if (stops.length === 0) {
        return;
      }

      // Distance safety check: reject routes where any segment > 100km
      // Prevents massive API responses that crash the native Google Maps SDK (OOM / GMSPolyline hang)
      const MAX_SEGMENT_DISTANCE = 100_000; // 100km in meters
      const allPoints = [
        { lat: effectiveOrigin.latitude, lng: effectiveOrigin.longitude },
        ...stops.map((s) => s.coords),
        destCoords,
      ];
      for (let i = 0; i < allPoints.length - 1; i++) {
        const segDist = calculateDistance(
          { latitude: allPoints[i].lat, longitude: allPoints[i].lng },
          { latitude: allPoints[i + 1].lat, longitude: allPoints[i + 1].lng },
        );
        if (segDist > MAX_SEGMENT_DISTANCE) {
          setRouteError({ code: 'NO_ROUTE' });
          setIsLoadingRoutes(false);
          return;
        }
      }

      setIsLoadingRoutes(true);
      setRouteError(null);

      try {
        const combinedSteps: RouteStep[] = [];
        let totalDurationSeconds = 0;
        let totalDistanceMeters = 0;
        let combinedPolyline = '';

        const segmentTargets = [...stops.map((s) => s.coords), destCoords];
        let currentPoint = { latitude: effectiveOrigin.latitude, longitude: effectiveOrigin.longitude };


        for (const target of segmentTargets) {
          if (cancelled) return;

          // Safety check for target
          if (!target || typeof target.lat !== 'number' || typeof target.lng !== 'number') {
            continue;
          }

          const originWp: Waypoint = { location: { latLng: { latitude: currentPoint.latitude, longitude: currentPoint.longitude } } };
          const destWp: Waypoint = { location: { latLng: { latitude: target.lat, longitude: target.lng } } };

          // Try transit first; if none, fallback to walking for this segment
          let res = await getTransitRoute(originWp, destWp,
            selectedArrivalTime ? { arrivalTime: selectedArrivalTime.toISOString() } : undefined
          );
          let firstRoute = res?.routes?.[0];
          if (!firstRoute) {
            try {
              const walkRes = await getWalkingRoute(originWp, destWp);
              if (walkRes?.routes?.[0]) {
                res = walkRes;
                firstRoute = walkRes.routes[0];
              }
            } catch (walkError) {
            }
          }
          const firstLeg = firstRoute?.legs?.[0];

          if (firstLeg?.steps && Array.isArray(firstLeg.steps)) {
            combinedSteps.push(...firstLeg.steps);
            // Prefer leg duration/distance; fallback to route-level if leg is missing in field mask
            const segDuration = parseDurationSeconds(firstLeg.duration) || parseDurationSeconds(firstRoute?.duration) || 0;
            const segDistance = (firstLeg.distanceMeters ?? firstRoute?.distanceMeters ?? 0) as number;
            totalDurationSeconds += segDuration;
            totalDistanceMeters += segDistance;

            console.log('[NAV LOOP] 📊 Combined steps length now:', combinedSteps.length);

            // Insert gray circle marker at intermediate stops (not at final destination)
            console.log('🟢🟢🟢 BEFORE MARKER CHECK 🟢🟢🟢');
            const isLastSegment = target === segmentTargets[segmentTargets.length - 1];
            console.log('🟡🟡🟡 isLastSegment:', isLastSegment);
            console.log('[NAV MARKER] 🎯 Checking marker insertion:', {
              target,
              isLastSegment,
              segmentTargetsLength: segmentTargets.length,
              lastTarget: segmentTargets[segmentTargets.length - 1]
            });

            if (!isLastSegment) {
              const stopIndex = segmentTargets.indexOf(target);
              const stopName = stops[stopIndex]?.name || `Stop ${stopIndex + 1}`;

              console.log('🔴🔴🔴 MARKER CODE RUNNING 🔴🔴🔴');
              console.log('[NAV MARKER] ✅ Inserting marker:', {
                stopIndex,
                stopName,
                stopsArray: stops,
                combinedStepsLength: combinedSteps.length
              });

              combinedSteps.push({
                distanceMeters: 0,
                staticDuration: '0s',
                polyline: { encodedPolyline: '' },
                startLocation: { latLng: { latitude: target.lat, longitude: target.lng } },
                endLocation: { latLng: { latitude: target.lat, longitude: target.lng } },
                navigationInstruction: { instructions: stopName },
                travelMode: 'TRANSIT',
              } as RouteStep);
              console.log('🔴🔴🔴 MARKER INSERTED 🔴🔴🔴');

            } else {
            }
          } else {
          }

          currentPoint = { latitude: target.lat, longitude: target.lng };
        }

        // Build a single encoded polyline from all step segments for fallback rendering
        try {
          const decodedPoints: [number, number][] = [];
          combinedSteps.forEach((step) => {
            if (step?.polyline?.encodedPolyline) {
              try {
                const pts = polyline.decode(step.polyline.encodedPolyline);
                if (Array.isArray(pts) && pts.length > 0) {
                  decodedPoints.push(...pts);
                }
              } catch (decodeErr) {
              }
            }
          });
          if (decodedPoints.length >= 2) {
            combinedPolyline = polyline.encode(decodedPoints);
          } else if (decodedPoints.length === 1) {
            // Fallback: repeat the single point to create a valid polyline
            combinedPolyline = polyline.encode([decodedPoints[0], decodedPoints[0]]);
          }
        } catch (encodeErr) {
        }

        // Filter out empty placeholder steps before passing to map to prevent child reordering crash
        const validSteps = combinedSteps.filter(step => step?.polyline?.encodedPolyline && step.polyline.encodedPolyline.length > 0);


        // Safety check: ensure we have at least some valid steps
        if (validSteps.length === 0) {
          setRouteError({ code: 'NO_ROUTE' });
          setIsLoadingRoutes(false);
          return;
        }

        const combinedRoute: Route = {
          legs: [
            {
              distanceMeters: totalDistanceMeters,
              duration: `${totalDurationSeconds}s`,
              staticDuration: `${totalDurationSeconds}s`,
              polyline: { encodedPolyline: combinedPolyline },
              startLocation: { latLng: { latitude: effectiveOrigin.latitude, longitude: effectiveOrigin.longitude } },
              endLocation: { latLng: { latitude: destCoords.lat, longitude: destCoords.lng } },
              steps: validSteps,
            },
          ],
          distanceMeters: totalDistanceMeters,
          duration: `${totalDurationSeconds}s`,
          staticDuration: `${totalDurationSeconds}s`,
          polyline: { encodedPolyline: combinedPolyline },
        };

        if (!cancelled) {
          setRoutes([combinedRoute]);
          setRouteError(null);
        }
      } catch (err) {
        if (cancelled) return;
        console.error('❌ Failed to compute route with stops:', err);
        if (isLikelyOfflineError(err)) {
          setRouteError({
            code: 'OFFLINE',
            details: err instanceof Error ? err.message : undefined,
          });
        } else {
          setRouteError({
            code: 'GENERIC',
            details: 'Failed to compute route with stops',
          });
        }
      } finally {
        if (!cancelled) {
          setIsLoadingRoutes(false);
        }
      }
    };

    recomputeWithStops();

    return () => {
      cancelled = true;
    };
  }, [stopsKey, effectiveOrigin?.latitude, effectiveOrigin?.longitude, currentDestination, selectedArrivalTime]);
};
