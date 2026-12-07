import type { Dispatch, SetStateAction } from 'react';

export type SetState<T> = Dispatch<SetStateAction<T>>;

// Value of a URL search param as returned by useLocalSearchParams
export type SearchParam = string | string[] | undefined;

export type LatLngCoords = { latitude: number; longitude: number };

export type LatLngPair = { lat: number; lng: number };

export type RouteIssueCode = 'NO_ROUTE' | 'OFFLINE' | 'NO_ORIGIN' | 'GENERIC';

export type RouteIssue = {
  code: RouteIssueCode;
  details?: string;
};

// Manage all locations as a unified list
export type LocationItem = {
  id: string;
  text: string;
  type: 'origin' | 'stop' | 'destination';
  isEditable: boolean;
  coords?: { lat: number; lng: number };
};

// Internal route polylines for map display
export type InternalRoutePolylines = {
  walkToStop: google.maps.LatLngLiteral[];
  busSegment: google.maps.LatLngLiteral[];
  walkFromStop: google.maps.LatLngLiteral[];
  busRouteColor?: string;
};

export type PanelState = 'closed' | 'animating' | 'expanded' | 'closing';

export type SearchMode = 'origin' | 'destination' | 'stop';
