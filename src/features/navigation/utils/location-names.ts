import type { Route } from '@/api';

import type { SearchParam } from '../types';

// Helper function to get actual location names from route data
export const getActualLocationNames = (
  routes: Route[],
  from: SearchParam,
  originName: string,
  toLocation: string
): { fromName: string; toName: string } => {
  // If we have route data, extract the actual stop names
  if (routes.length > 0 && routes[0].legs?.[0]?.steps) {
    const steps = routes[0].legs[0].steps;

    // Find the first transit step to get the departure stop name
    const firstTransitStep = steps.find(step => step.travelMode === 'TRANSIT');
    const departureStopName = firstTransitStep?.transitDetails?.stopDetails?.departureStop?.name;

    // Find the last transit step to get the arrival stop name
    const lastTransitStep = [...steps].reverse().find(step => step.travelMode === 'TRANSIT');
    const arrivalStopName = lastTransitStep?.transitDetails?.stopDetails?.arrivalStop?.name;

    return {
      fromName: departureStopName || (typeof from === 'string' ? from : 'Your location'),
      toName: arrivalStopName || toLocation,
    };
  }

  // Fallback to URL parameters or custom origin
  return {
    fromName: originName,
    toName: toLocation,
  };
};
