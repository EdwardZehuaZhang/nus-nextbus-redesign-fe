import { getBusStationByName } from '@/lib/bus-stations';

import { NUS_CAMPUS_BOUNDS } from '../constants';
import type { LatLngPair, SearchParam } from '../types';

// Helper to check if coordinates are within NUS campus
export const isWithinNUSCampus = (lat: number, lng: number): boolean => {
  return lat >= NUS_CAMPUS_BOUNDS.south && 
         lat <= NUS_CAMPUS_BOUNDS.north && 
         lng >= NUS_CAMPUS_BOUNDS.west && 
         lng <= NUS_CAMPUS_BOUNDS.east;
};

// Helper to map destination names to coordinates (simplified for now)
export const resolveDestinationCoordinates = (
  dest: string,
  destinationLat: SearchParam,
  destinationLng: SearchParam
): LatLngPair | null => {
  console.log('🎯 [getDestinationCoordinates] Resolving destination:', dest);
  console.log('   destinationLat/Lng from URL:', destinationLat, destinationLng);

  // PRIORITY 1: Check if destination name matches a known bus stop
  // This ensures we use correct bus stop coordinates even if Google provides different coords
  const busStation = getBusStationByName(dest);
  if (busStation?.coordinates) {
    console.log('📍 [DESTINATION] Found as bus stop in database:', {
      name: dest,
      lat: busStation.coordinates.latitude,
      lng: busStation.coordinates.longitude,
    });
    console.log('   ✓ Using bus stop coordinates (ignoring URL coords if different)');
    return {
      lat: busStation.coordinates.latitude,
      lng: busStation.coordinates.longitude,
    };
  }

  // PRIORITY 2: Check if destination matches hardcoded destinations
  const destinations: Record<string, { lat: number; lng: number }> = {
    // Residential Colleges
    'COM1': { lat: 1.29453, lng: 103.77397 },
    'COM2': { lat: 1.29453, lng: 103.77397 },
    'COM3': { lat: 1.29453, lng: 103.77397 },
    'PGP': { lat: 1.29289, lng: 103.78004 },
    'KRB': { lat: 1.29481, lng: 103.76986 },

    // Academic Buildings
    'LT13': { lat: 1.29464, lng: 103.77131 },
    'AS5': { lat: 1.29364, lng: 103.77253 },
    'BIZ2': { lat: 1.29363, lng: 103.77534 },
    'TCOMS': { lat: 1.29289, lng: 103.77657 },
    'YIHHT': { lat: 1.29869, lng: 103.77463 },
    'MUSEUM': { lat: 1.30120, lng: 103.77372 },

    // Special Locations (common names)
    'UTOWN': { lat: 1.30373, lng: 103.77434 },
    'UNIVERSITY TOWN': { lat: 1.30373, lng: 103.77434 },
    'UTown': { lat: 1.30373, lng: 103.77434 },
    'THE ICON': { lat: 1.29700, lng: 103.77300 },
    'VENTUS': { lat: 1.29400, lng: 103.77600 },
    'KENT RIDGE': { lat: 1.29400, lng: 103.77000 },
    'SCIENCE': { lat: 1.29300, lng: 103.77500 },
    'ENGINEERING': { lat: 1.29500, lng: 103.77200 },
  };

  // Try exact match first (case-insensitive)
  const upperDest = dest.toUpperCase();
  if (destinations[upperDest]) {
    console.log('📍 [DESTINATION] Found exact match in hardcoded destinations:', destinations[upperDest]);
    return destinations[upperDest];
  }

  // Try partial match in hardcoded destinations
  for (const [key, coords] of Object.entries(destinations)) {
    if (key.includes(upperDest) || upperDest.includes(key)) {
      console.log('📍 [DESTINATION] Found partial match in hardcoded destinations:', key, coords);
      return coords;
    }
  }

  // PRIORITY 3: Use explicit coordinates from URL (for Google Places)
  // Only use these if destination is NOT a known bus stop or landmark
  if (typeof destinationLat === 'string' && typeof destinationLng === 'string') {
    const lat = parseFloat(destinationLat);
    const lng = parseFloat(destinationLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      console.log('📍 [DESTINATION] Using explicit coordinates from URL params (Google Place):', { lat, lng });
      console.log('   ℹ️  Destination name not found in bus stops or landmarks:', dest);
      return { lat, lng };
    }
  }

  console.warn('⚠️ [DESTINATION] No coordinates found for:', dest);
  return null;
};
