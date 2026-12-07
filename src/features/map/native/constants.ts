import type { Region } from 'react-native-maps';

export const DEFAULT_REGION: Region = {
  latitude: 1.2895, // Moved further down (south)
  longitude: 103.777, // Adjusted slightly right (east)
  latitudeDelta: 0.02, // Zoom level 14 - zoomed out to see full campus
  longitudeDelta: 0.02,
};

// Calculate bounded region from a list of coordinates and convert to zoom level.
// This is used for route fitting to ensure all route points are visible.
// Returns a Camera object for use with animateCamera on Android.
// Negative latitude shifts move the content upward on screen (center moves south).
export const ROUTE_CAMERA_LAT_OFFSET = -0.002;

// Mobile zoom offset to align with web zoom levels
// Mobile zoom 14 (default latitudeDelta 0.02) should behave like web zoom 16
// This offset makes mobile zoom calculations match web behavior
export const MOBILE_ZOOM_OFFSET = 2;

// Debug logging for route rendering
export const DEBUG_ROUTES = false;

// Viewport windowing: only cluster markers within visible bounds + padding
// This reduces Supercluster from processing entire dataset to only visible region
export const BOUNDS_PADDING = 0.02; // ~2km padding around viewport

// Static route colors (no API dependency)
export const ROUTE_COLORS: Record<string, string> = {
  A1: '#BE1E2D',
  A2: '#E3CE0B',
  D1: '#C77DE2',
  D2: '#6F1B6F',
  L: '#BFBFBF',
  E: '#00B050',
  K: '#345A9B',
  R1: '#FF7913',
  R2: '#008200',
  P: '#838383',
};

// Priority stops shown at zoom level 14 (minimal set of key locations)
export const ZOOM_14_PRIORITY_STOPS = [
  'KR MRT',
  'PGP',
  'COM 3',
  'KR Bus Ter',
  'CLB',
  'EA',
  'Museum',
  'UTown',
  'UHC',
  'S 17',
  'UHall',
  'TCOMS',
];

// Key stops to show at zoom 18 (very zoomed out)
export const ZOOM_18_KEY_STOPS = [
  'UTown',
  'UHC',
  'KR Bus Ter',
  'KR MRT',
  'TCOMS',
];

// Priority stops that should be shown at zoom level 15-16 (expanded key locations)
export const PRIORITY_STOPS = [
  'COM 3',
  'TCOMS',
  'PGP Foyer',
  'KR MRT',
  'S 17',
  'UHall',
  'UHC',
  'YIH',
  'Museum',
  'Kent Vale',
  'EA',
  'UTown',
  'SDE3',
  'KR Bus Ter',
  'CLB',
  'Opp NUSS',
  'College Gr',
  'BG MRT',
  'OTH Bldg',
];
