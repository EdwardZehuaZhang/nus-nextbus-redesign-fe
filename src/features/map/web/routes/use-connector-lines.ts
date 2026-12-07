import polyline from '@mapbox/polyline';
import React, { useEffect, useRef } from 'react';

import { type LatLng } from '@/api/google-maps';
import { type RouteStep } from '@/api/google-routes';

// Hook to draw dotted connector lines from user location to route start and route end to destination
export const useConnectorLines = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  origin?: LatLng,
  destination?: LatLng,
  routePolyline?: string,
  routeSteps?: RouteStep[],
  internalRoutePolylines?: {
    walkToStop: google.maps.LatLngLiteral[];
    busSegment: google.maps.LatLngLiteral[];
    walkFromStop: google.maps.LatLngLiteral[];
    busRouteColor?: string;
  } | null,
  showRouteConnectors: boolean = false
) => {
  const startConnectorRef = useRef<google.maps.Polyline | null>(null);
  const endConnectorRef = useRef<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!showRouteConnectors) {
      if (startConnectorRef.current) {
        startConnectorRef.current.setMap(null);
        startConnectorRef.current = null;
      }
      if (endConnectorRef.current) {
        endConnectorRef.current.setMap(null);
        endConnectorRef.current = null;
      }
      return;
    }
    if (!mapRef.current || typeof window === 'undefined' || !window.google)
      return;

    const decodePolylinePath = (encoded?: string) => {
      if (!encoded) return [] as google.maps.LatLngLiteral[];
      return polyline.decode(encoded).map(([lat, lng]) => ({ lat, lng }));
    };

    const resolveRouteEndpoints = () => {
      if (routePolyline) {
        const decodedPath = decodePolylinePath(routePolyline);
        if (decodedPath.length > 0) {
          return {
            routeStart: decodedPath[0],
            routeEnd: decodedPath[decodedPath.length - 1],
          };
        }
      }

      if (Array.isArray(routeSteps) && routeSteps.length > 0) {
        const firstStep = routeSteps[0];
        const lastStep = routeSteps[routeSteps.length - 1];
        const stepStart = firstStep?.startLocation?.latLng;
        const stepEnd = lastStep?.endLocation?.latLng;

        if (stepStart && stepEnd) {
          return {
            routeStart: { lat: stepStart.latitude, lng: stepStart.longitude },
            routeEnd: { lat: stepEnd.latitude, lng: stepEnd.longitude },
          };
        }

        const firstPolylineStep = routeSteps.find(
          (step) => step.polyline?.encodedPolyline
        );
        const lastPolylineStep = [...routeSteps]
          .reverse()
          .find((step) => step.polyline?.encodedPolyline);

        if (firstPolylineStep?.polyline?.encodedPolyline) {
          const firstPath = decodePolylinePath(
            firstPolylineStep.polyline.encodedPolyline
          );
          const lastPath = lastPolylineStep?.polyline?.encodedPolyline
            ? decodePolylinePath(lastPolylineStep.polyline.encodedPolyline)
            : firstPath;

          if (firstPath.length > 0 && lastPath.length > 0) {
            return {
              routeStart: firstPath[0],
              routeEnd: lastPath[lastPath.length - 1],
            };
          }
        }
      }

      if (internalRoutePolylines) {
        const walkToStop = Array.isArray(internalRoutePolylines.walkToStop)
          ? internalRoutePolylines.walkToStop
          : [];
        const walkFromStop = Array.isArray(internalRoutePolylines.walkFromStop)
          ? internalRoutePolylines.walkFromStop
          : [];
        const busSegment = Array.isArray(internalRoutePolylines.busSegment)
          ? internalRoutePolylines.busSegment
          : [];

        const routeStart =
          busSegment.length > 0
            ? busSegment[0]
            : walkToStop.length > 0
              ? walkToStop[0]
              : undefined;
        const routeEnd =
          busSegment.length > 0
            ? busSegment[busSegment.length - 1]
            : walkFromStop.length > 0
              ? walkFromStop[walkFromStop.length - 1]
              : undefined;

        if (routeStart && routeEnd) {
          return { routeStart, routeEnd };
        }
      }

      return null;
    };

    // Remove existing connector lines
    if (startConnectorRef.current) {
      startConnectorRef.current.setMap(null);
      startConnectorRef.current = null;
    }
    if (endConnectorRef.current) {
      endConnectorRef.current.setMap(null);
      endConnectorRef.current = null;
    }

    const endpoints = resolveRouteEndpoints();

    if (endpoints) {
      const { routeStart, routeEnd } = endpoints;

      // Draw dotted line from user/origin location to route start
      if (origin) {
        const userLocation = { lat: origin.lat, lng: origin.lng };
        startConnectorRef.current = new google.maps.Polyline({
          path: [userLocation, routeStart],
          geodesic: true,
          strokeColor: '#274F9C',
          strokeOpacity: 0.6,
          strokeWeight: 2,
          zIndex: 50,
          clickable: false,
          icons: [
            {
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: '#274F9C',
                fillOpacity: 0.8,
                strokeColor: '#274F9C',
                strokeOpacity: 1,
                strokeWeight: 0,
                scale: 3,
              },
              offset: '0',
              repeat: '8px',
            },
          ],
          map: mapRef.current,
        });
      }

      // Draw dotted line from route end to destination
      if (destination) {
        const destinationLocation = {
          lat: destination.lat,
          lng: destination.lng,
        };
        endConnectorRef.current = new google.maps.Polyline({
          path: [routeEnd, destinationLocation],
          geodesic: true,
          strokeColor: '#274F9C',
          strokeOpacity: 0.6,
          strokeWeight: 2,
          zIndex: 50,
          clickable: false,
          icons: [
            {
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: '#274F9C',
                fillOpacity: 0.8,
                strokeColor: '#274F9C',
                strokeOpacity: 1,
                strokeWeight: 0,
                scale: 3,
              },
              offset: '0',
              repeat: '8px',
            },
          ],
          map: mapRef.current,
        });
      }
    }

    return () => {
      if (startConnectorRef.current) {
        startConnectorRef.current.setMap(null);
      }
      if (endConnectorRef.current) {
        endConnectorRef.current.setMap(null);
      }
    };
  }, [origin, destination, routePolyline, routeSteps, internalRoutePolylines, mapRef, showRouteConnectors]);
};
