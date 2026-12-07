import type { Region } from 'react-native-maps';

import type { RouteCode } from '@/api/bus';
import type { LatLng } from '@/api/google-maps';
import type { CanteenVenue } from '@/data/canteens';
import type { Printer as PrinterLocation } from '@/data/printer-locations';
import type { SportsFacility } from '@/data/sports-facilities';

export type MapPlaceSelection = {
  name: string;
  address?: string;
  coordinates: { latitude: number; longitude: number };
  stopId?: string;
  type?:
    | 'hospital'
    | 'mrt'
    | 'library'
    | 'bus-terminal'
    | 'bus-stop'
    | 'location'
    | 'google-place';
  photo?: string;
  rating?: number;
  userRatingsTotal?: number;
  priceLevel?: number;
  openNow?: boolean;
};

export type MapSelection =
  | { type: 'place'; place: MapPlaceSelection }
  | { type: 'printer'; printer: PrinterLocation }
  | { type: 'sports'; facility: SportsFacility }
  | { type: 'canteen'; canteen: CanteenVenue };

export interface InteractiveMapProps {
  origin?: LatLng;
  destination?: LatLng;
  waypoints?: LatLng[];
  routePolyline?: string;
  routeSteps?: any[];
  internalRoutePolylines?: {
    walkToStop: { lat: number; lng: number }[];
    busSegment: { lat: number; lng: number }[];
    walkFromStop: { lat: number; lng: number }[];
    busRouteColor?: string;
  };
  onMarkerPress?: (
    type: 'origin' | 'destination' | 'waypoint',
    index?: number
  ) => void;
  initialRegion?: Region;
  style?: any;
  mapType?: 'standard' | 'satellite' | 'hybrid' | 'terrain';
  onMapTypeChangeReady?: (
    handler: (mapType: 'standard' | 'satellite' | 'hybrid' | 'terrain') => void
  ) => void;
  showD1Route?: boolean;
  activeRoute?: RouteCode | null;
  onActiveRouteChange?: (route: RouteCode | null) => void;
  showBusStops?: boolean;
  showLandmarks?: boolean;
  showMapControls?: boolean;
  showOriginMarker?: boolean;
  visibleBusStops?: string[];
  visibleBusStopsColor?: string;
  mapFilters?: Record<string, boolean>;
  onMapFiltersChange?: (filters: Record<string, boolean>) => void;
  onMapItemSelect?: (selection: MapSelection | null) => void;
  enablePlaceDetails?: boolean;
  selectedMapItem?: MapSelection | null;
  forceResetCenter?: boolean;
  showRouteConnectors?: boolean;
}
