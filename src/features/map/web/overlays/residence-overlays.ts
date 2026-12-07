import { RESIDENCE_STROKE_WEIGHT } from '@/features/map/web/constants/map-config';
import { CAPT_BOUNDARY, EUSOFF_HALL_BOUNDARY, HELIX_HOUSE_BOUNDARY, KENT_RIDGE_HALL_BOUNDARY, KING_EDWARD_VII_HALL_BOUNDARY, LIGHTHOUSE_BOUNDARY, PGPR_BOUNDARY, PIONEER_HOUSE_BOUNDARY, RAFFLES_HALL_BOUNDARY, RC4_BOUNDARY, RVRC_BOUNDARY, SHEARES_HALL_BOUNDARY, TEMASEK_HALL_BOUNDARY, TEMBUSU_COLLEGE_BOUNDARY, VALOUR_HOUSE_BOUNDARY } from '@/features/map/web/constants/residence-boundaries';

// Helper function to create PGPR overlay
export const createPGPROverlay = (map: google.maps.Map): google.maps.Polygon => {
  const pgprOverlay = new google.maps.Polygon({
    paths: PGPR_BOUNDARY,
    strokeColor: '#136207', // PGPR green
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#136207', // PGPR green fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  pgprOverlay.setMap(map);
  return pgprOverlay;
};

// Helper function to create Light House overlay
export const createLightHouseOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const lightHouseOverlay = new google.maps.Polygon({
    paths: LIGHTHOUSE_BOUNDARY,
    strokeColor: '#DDB42A', // Light House gold
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#DDB42A', // Light House gold fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  lightHouseOverlay.setMap(map);
  return lightHouseOverlay;
};

// Helper function to create Pioneer House overlay
export const createPioneerHouseOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const pioneerHouseOverlay = new google.maps.Polygon({
    paths: PIONEER_HOUSE_BOUNDARY,
    strokeColor: '#2F3487', // Pioneer House deep blue
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#2F3487', // Pioneer House deep blue fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  pioneerHouseOverlay.setMap(map);
  return pioneerHouseOverlay;
};

// Helper function to create Helix House overlay
export const createHelixHouseOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const helixHouseOverlay = new google.maps.Polygon({
    paths: HELIX_HOUSE_BOUNDARY,
    strokeColor: '#A51C38', // Helix House burgundy
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#A51C38', // Helix House burgundy fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  helixHouseOverlay.setMap(map);
  return helixHouseOverlay;
};

// Helper function to create King Edward VII Hall overlay
export const createKingEdwardVIIHallOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const kingEdwardVIIHallOverlay = new google.maps.Polygon({
    paths: KING_EDWARD_VII_HALL_BOUNDARY,
    strokeColor: '#8B0000', // Deep dark red
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#8B0000', // Deep dark red
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  kingEdwardVIIHallOverlay.setMap(map);
  return kingEdwardVIIHallOverlay;
};

// Helper function to create Sheares Hall overlay
export const createShearesHallOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const shearesHallOverlay = new google.maps.Polygon({
    paths: SHEARES_HALL_BOUNDARY,
    strokeColor: '#CC5500', // Deep burnt orange
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#CC5500', // Deep burnt orange
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  shearesHallOverlay.setMap(map);
  return shearesHallOverlay;
};

// Helper function to create Kent Ridge Hall overlay
export const createKentRidgeHallOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const kentRidgeHallOverlay = new google.maps.Polygon({
    paths: KENT_RIDGE_HALL_BOUNDARY,
    strokeColor: '#1E3A8A', // Deep royal blue
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#1E3A8A', // Deep royal blue
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  kentRidgeHallOverlay.setMap(map);
  return kentRidgeHallOverlay;
};

// Helper function to create Temasek Hall overlay
export const createTemasekHallOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const temasekHallOverlay = new google.maps.Polygon({
    paths: TEMASEK_HALL_BOUNDARY,
    strokeColor: '#4A5568', // Deep slate gray
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#4A5568', // Deep slate gray
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  temasekHallOverlay.setMap(map);
  return temasekHallOverlay;
};

// Helper function to create Eusoff Hall overlay
export const createEusoffHallOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const eusoffHallOverlay = new google.maps.Polygon({
    paths: EUSOFF_HALL_BOUNDARY,
    strokeColor: '#B8860B', // Deep golden yellow
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#B8860B', // Deep golden yellow
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  eusoffHallOverlay.setMap(map);
  return eusoffHallOverlay;
};

// Helper function to create Raffles Hall overlay
export const createRafflesHallOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const rafflesHallOverlay = new google.maps.Polygon({
    paths: RAFFLES_HALL_BOUNDARY,
    strokeColor: '#2D5016', // Deep forest green
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#2D5016', // Deep forest green
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  rafflesHallOverlay.setMap(map);
  return rafflesHallOverlay;
};

// Helper function to create CAPT overlay
export const createCAPTOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const captOverlay = new google.maps.Polygon({
    paths: CAPT_BOUNDARY,
    strokeColor: '#7B123A', // CAPT burgundy
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#7B123A', // CAPT burgundy fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  captOverlay.setMap(map);
  return captOverlay;
};

// Helper function to create RC4 overlay
export const createRC4Overlay = (map: google.maps.Map): google.maps.Polygon => {
  const rc4Overlay = new google.maps.Polygon({
    paths: RC4_BOUNDARY,
    strokeColor: '#219181', // RC4 teal
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#219181', // RC4 teal fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  rc4Overlay.setMap(map);
  return rc4Overlay;
};

// Helper function to create RVRC overlay
export const createRVRCOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const rvrcOverlay = new google.maps.Polygon({
    paths: RVRC_BOUNDARY,
    strokeColor: '#48256A', // RVRC purple
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#48256A', // RVRC purple fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  rvrcOverlay.setMap(map);
  return rvrcOverlay;
};

// Helper function to create Tembusu College overlay
export const createTembusuCollegeOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const tembusuOverlay = new google.maps.Polygon({
    paths: TEMBUSU_COLLEGE_BOUNDARY,
    strokeColor: '#02522F', // Tembusu dark green
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#02522F', // Tembusu dark green fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  tembusuOverlay.setMap(map);
  return tembusuOverlay;
};

// Helper function to create Valour House overlay
export const createValourHouseOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const valourOverlay = new google.maps.Polygon({
    paths: VALOUR_HOUSE_BOUNDARY,
    strokeColor: '#340860', // Valour deep purple
    strokeOpacity: 1.0,
    strokeWeight: RESIDENCE_STROKE_WEIGHT,
    fillColor: '#340860', // Valour deep purple fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  valourOverlay.setMap(map);
  return valourOverlay;
};
