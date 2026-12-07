import type { LatLng } from '@/api/google-maps';

import type { InteractiveMapProps } from '../types';
import { hexToRgba } from './colors';
import { tryDecodePolyline } from './polyline';

export const buildConnectorSegments = ({
  connectorOrigin,
  connectorDestination,
  internalRoutePolylines,
  routeSteps,
  routeCoordinates,
  showRouteConnectors,
}: {
  connectorOrigin: LatLng | undefined;
  connectorDestination: LatLng | undefined;
  internalRoutePolylines: InteractiveMapProps['internalRoutePolylines'];
  routeSteps: InteractiveMapProps['routeSteps'];
  routeCoordinates: { latitude: number; longitude: number }[];
  showRouteConnectors: boolean;
}) => {
  const segments: Array<{
    key: string;
    coordinates: { latitude: number; longitude: number }[];
    strokeColor: string;
    strokeWidth: number;
    lineDashPattern: number[];
    zIndex: number;
  }> = [];

  if (!showRouteConnectors) {
    return segments;
  }

  // Early exit if we don't have both origin and destination
  if (!connectorOrigin || !connectorDestination) {
    return segments;
  }

  const routeEndpoints = (() => {
    if (internalRoutePolylines) {
      const busSeg = internalRoutePolylines.busSegment || [];
      const walkToStop = internalRoutePolylines.walkToStop || [];
      const walkFromStop = internalRoutePolylines.walkFromStop || [];



      // For internal routes: connectors bridge gaps between origin/destination and the rendered segments
      // Priority: walkToStop > busSegment for start, walkFromStop > busSegment for end
      // This ensures connectors connect to the actual visible route segments
      
      let startPoint = null;
      let endPoint = null;

      // Determine route start: prefer walkToStop if it exists and will be rendered (length > 1)
      if (walkToStop.length > 1) {
        startPoint = walkToStop[0];
      } else if (busSeg.length > 0) {
        startPoint = busSeg[0];
      }
      
      // Determine route end: prefer walkFromStop if it exists and will be rendered (length > 1)
      if (walkFromStop.length > 1) {
        endPoint = walkFromStop[walkFromStop.length - 1];
      } else if (busSeg.length > 0) {
        endPoint = busSeg[busSeg.length - 1];
      }



      if (startPoint && endPoint) {
        return {
          routeStart: { latitude: startPoint.lat, longitude: startPoint.lng },
          routeEnd: { latitude: endPoint.lat, longitude: endPoint.lng },
        };
      }
    }

    if (routeSteps && routeSteps.length > 0) {
      const firstStep = routeSteps[0];
      const lastStep = routeSteps[routeSteps.length - 1];
      const start = firstStep?.startLocation?.latLng;
      const end = lastStep?.endLocation?.latLng;

      if (start && end) {
        return {
          routeStart: { latitude: start.latitude, longitude: start.longitude },
          routeEnd: { latitude: end.latitude, longitude: end.longitude },
        };
      }

      const firstPolylineStep = routeSteps.find((step: any) => step?.polyline?.encodedPolyline);
      const lastPolylineStep = [...routeSteps]
        .reverse()
        .find((step: any) => step?.polyline?.encodedPolyline);

      if (firstPolylineStep?.polyline?.encodedPolyline) {
        const firstPath = tryDecodePolyline(firstPolylineStep.polyline.encodedPolyline);
        const lastPath = lastPolylineStep?.polyline?.encodedPolyline
          ? tryDecodePolyline(lastPolylineStep.polyline.encodedPolyline)
          : firstPath;

        if (firstPath.length > 0 && lastPath.length > 0) {
          return {
            routeStart: firstPath[0],
            routeEnd: lastPath[lastPath.length - 1],
          };
        }
      }
    }

    if (routeCoordinates.length > 0) {
      return {
        routeStart: routeCoordinates[0],
        routeEnd: routeCoordinates[routeCoordinates.length - 1],
      };
    }

    return null;
  })();



  if (!routeEndpoints) {
    // FALLBACK: If no route segments exist, draw a direct connector from origin to destination
    const originPoint = { latitude: connectorOrigin.lat, longitude: connectorOrigin.lng };
    const destPoint = { latitude: connectorDestination.lat, longitude: connectorDestination.lng };
    
    // Calculate distance to prevent rendering extreme-distance connectors (OOM prevention)
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371e3; // Earth radius in meters
    const φ1 = toRad(originPoint.latitude);
    const φ2 = toRad(destPoint.latitude);
    const Δφ = toRad(destPoint.latitude - originPoint.latitude);
    const Δλ = toRad(destPoint.longitude - originPoint.longitude);
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    // Don't render connector if distance > 100km (prevents OOM for impossible routes)
    if (distance > 100_000) {
      return segments;
    }
    
    const dottedColor = hexToRgba('#274F9C', 1.0);
    
    segments.push({
      key: 'connector-direct',
      coordinates: [originPoint, destPoint],
      strokeColor: dottedColor,
      strokeWidth: 5,
      lineDashPattern: [1, 4],
      zIndex: 40,
    });
    
    return segments;
  }



  // Use a more visible color and wider stroke for connectors
  const dottedColor = hexToRgba('#274F9C', 1.0);

  // Helper to calculate distance between two points (simple Euclidean distance)
  const getDistance = (p1: { latitude: number; longitude: number }, p2: { latitude: number; longitude: number }) => {
    const latDiff = p1.latitude - p2.latitude;
    const lngDiff = p1.longitude - p2.longitude;
    return Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);
  };

  // Reduced minimum distance to render more connectors (from 0.0001 to 0.00001 degrees ≈ 1 meter)
  const MIN_CONNECTOR_DISTANCE = 0.00001;

  const originPoint = { latitude: connectorOrigin.lat, longitude: connectorOrigin.lng };
  const distanceToStart = getDistance(originPoint, routeEndpoints.routeStart);
  

  
  if (distanceToStart > MIN_CONNECTOR_DISTANCE) {
    segments.push({
      key: 'connector-start',
      coordinates: [
        originPoint,
        routeEndpoints.routeStart,
      ],
      strokeColor: dottedColor,
      strokeWidth: 5,
      lineDashPattern: [1, 4],
      zIndex: 45,
    });
  } else {
  }

  const destPoint = { latitude: connectorDestination.lat, longitude: connectorDestination.lng };
  const distanceToEnd = getDistance(routeEndpoints.routeEnd, destPoint);
  
  if (distanceToEnd > MIN_CONNECTOR_DISTANCE) {
    segments.push({
      key: 'connector-end',
      coordinates: [
        routeEndpoints.routeEnd,
        destPoint,
      ],
      strokeColor: dottedColor,
      strokeWidth: 5,
      lineDashPattern: [1, 4],
      zIndex: 45,
    });
  } else {
  }


  
  return segments;
};
