import { CDE_AREA_BOUNDARY, COMBIZ_AREA_BOUNDARY, DARK_BLUE_AREA_BOUNDARY, DARK_ORANGE_AREA_BOUNDARY, FASS_AREA_BOUNDARY, LAW_AREA_BOUNDARY, YELLOW_AREA_BOUNDARY } from '@/features/map/web/constants/academic-boundaries';
import { BLUE_AREA_BOUNDARY, ORANGE_AREA_BOUNDARY } from '@/features/map/web/constants/campus-boundary';
import { ACADEMIC_STROKE_WEIGHT } from '@/features/map/web/constants/map-config';

// Helper function to create orange area overlay
export const createOrangeAreaOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const orangeArea = new google.maps.Polygon({
    paths: ORANGE_AREA_BOUNDARY,
    strokeColor: '#FF0000', // Red color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#FF0000', // Red fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  orangeArea.setMap(map);
  return orangeArea;
};

// Helper function to create blue area overlay
export const createBlueAreaOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const blueArea = new google.maps.Polygon({
    paths: BLUE_AREA_BOUNDARY,
    strokeColor: '#1E90FF', // Blue color (Dodger Blue)
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#1E90FF', // Blue fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  blueArea.setMap(map);
  return blueArea;
};

// Helper function to create dark blue area overlay
export const createDarkBlueAreaOverlay = (
  map: google.maps.Map
): google.maps.Polygon => {
  const darkBlueArea = new google.maps.Polygon({
    paths: DARK_BLUE_AREA_BOUNDARY,
    strokeColor: '#00008B', // Dark blue color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#00008B', // Dark blue fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  darkBlueArea.setMap(map);
  return darkBlueArea;
};

// Helper function to create yellow area overlay
export const createYellowAreaOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const yellowArea = new google.maps.Polygon({
    paths: YELLOW_AREA_BOUNDARY,
    strokeColor: '#FA9E0D', // Kent Ridge color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#FA9E0D', // Kent Ridge fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  yellowArea.setMap(map);
  return yellowArea;
};

// Helper function to create dark orange area overlay
export const createDarkOrangeAreaOverlay = (
  map: google.maps.Map
): google.maps.Polygon => {
  const darkOrangeArea = new google.maps.Polygon({
    paths: DARK_ORANGE_AREA_BOUNDARY,
    strokeColor: '#800080', // Purple color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#800080', // Purple fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  darkOrangeArea.setMap(map);
  return darkOrangeArea;
};

// Helper function to create CDE area overlay
export const createCDEAreaOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const cdeArea = new google.maps.Polygon({
    paths: CDE_AREA_BOUNDARY,
    strokeColor: '#D7AE63', // CDE color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#D7AE63', // CDE fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  cdeArea.setMap(map);
  return cdeArea;
};

// Helper function to create FASS area overlay
export const createFASSAreaOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const fassArea = new google.maps.Polygon({
    paths: FASS_AREA_BOUNDARY,
    strokeColor: '#006400', // Dark green color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#006400', // Dark green fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  fassArea.setMap(map);
  return fassArea;
};

// Helper function to create COM/BIZ area overlay
export const createCOMBIZAreaOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const combizArea = new google.maps.Polygon({
    paths: COMBIZ_AREA_BOUNDARY,
    strokeColor: '#8B0000', // Dark red color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#8B0000', // Dark red fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  combizArea.setMap(map);
  return combizArea;
};

// Helper function to create LAW area overlay
export const createLAWAreaOverlay = (map: google.maps.Map): google.maps.Polygon => {
  const lawArea = new google.maps.Polygon({
    paths: LAW_AREA_BOUNDARY,
    strokeColor: '#FFFFFF', // White color
    strokeOpacity: 1.0,
    strokeWeight: ACADEMIC_STROKE_WEIGHT,
    fillColor: '#FFFFFF', // White fill
    fillOpacity: 0.2, // Transparent overlay
    geodesic: true,
    clickable: false, // Allow clicks to pass through to the map
  });
  lawArea.setMap(map);
  return lawArea;
};
