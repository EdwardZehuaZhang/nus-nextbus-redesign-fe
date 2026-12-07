import { type RouteCode } from '@/api/bus';
import { type LatLng } from '@/api/google-maps';
import { type RouteStep } from '@/api/google-routes';
import { type CanteenVenue } from '@/data/canteens';
import { type Printer } from '@/data/printer-locations';
import { type SportsFacility } from '@/data/sports-facilities';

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
  | { type: 'printer'; printer: Printer }
  | { type: 'sports'; facility: SportsFacility }
  | { type: 'canteen'; canteen: CanteenVenue };

export interface InteractiveMapProps {
  origin?: LatLng;
  destination?: LatLng;
  waypoints?: LatLng[];
  routePolyline?: string;
  routeSteps?: RouteStep[]; // Individual route steps for multi-colored rendering
  // Internal route polylines (for NUS shuttle routes)
  internalRoutePolylines?: {
    walkToStop: google.maps.LatLngLiteral[];
    busSegment: google.maps.LatLngLiteral[];
    walkFromStop: google.maps.LatLngLiteral[];
    busRouteColor?: string; // Color for the bus segment
  } | null;
  onMarkerPress?: (
    type: 'origin' | 'destination' | 'waypoint',
    index?: number
  ) => void;
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  style?: any;
  showD1Route?: boolean; // Control D1 bus route visibility
  activeRoute?: RouteCode | null; // Active route code to show live buses
  onActiveRouteChange?: (route: RouteCode | null) => void; // Callback when filter route changes
  showLandmarks?: boolean; // Control landmark visibility (default true)
  showUserLocation?: boolean; // Control user location marker visibility (default true)
  showMapControls?: boolean; // Control map type/layer controls visibility (default true)
  showBusStops?: boolean; // Control bus stop markers visibility (default false)
  visibleBusStops?: string[]; // Array of bus stop short names to display (if provided, only these stops will be shown)
  visibleBusStopsColor?: string; // Optional color override for visible bus stops (internal routes)
  mapFilters?: Record<string, boolean>; // External map filters state
  onMapFiltersChange?: (filters: Record<string, boolean>) => void; // Callback when filters change
  onMapTypeChangeReady?: (
    handler: (mapType: google.maps.MapTypeId | 'dark' | 'light') => void
  ) => void; // Callback to receive map type change handler
  enablePlaceDetails?: boolean; // Control place details compact element visibility (default true)
  onMapItemSelect?: (selection: MapSelection | null) => void;
  selectedMapItem?: MapSelection | null;
  forceResetCenter?: boolean; // Force reset map center to initial region
  showRouteConnectors?: boolean; // Control route connector dotted lines (default false)
}

export type CurrentMapType = 'light' | 'dark' | google.maps.MapTypeId;
