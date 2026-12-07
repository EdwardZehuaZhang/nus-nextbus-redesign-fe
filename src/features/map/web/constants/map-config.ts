// Route fit bounds padding - adjust these to change map zoom and position
export const ROUTE_FIT_BOUNDS_PADDING = {
  top: 280,
  right: 220,
  bottom: 520,
  left: 220,
};

// Use a campus-centered starting point. The user provided a screen-centered
// coordinate to try first so the map appears higher on the screen (accounts
// for the bottom panel overlay).
export const DEFAULT_REGION = {
  latitude: 1.295123780071173,
  longitude: 103.77776037392553,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export const PADDING = { top: 50, right: 50, bottom: 50, left: 50 };

// Residence overlay stroke weight - adjust this to make boundary lines thinner/thicker
export const RESIDENCE_STROKE_WEIGHT = 1;

// Academic overlay stroke weight - adjust this to make boundary lines thinner/thicker
export const ACADEMIC_STROKE_WEIGHT = 2;

// Bus route stroke weight - adjust this to make bus route lines thinner/thicker
export const BUS_ROUTE_STROKE_WEIGHT = 3;
