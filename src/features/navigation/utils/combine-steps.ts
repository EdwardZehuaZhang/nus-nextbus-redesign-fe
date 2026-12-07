import { durationToMinutes, type RouteStep } from '@/api';

export type CombinedStep = {
  type: 'WALK' | 'TRANSIT' | 'WAYPOINT';
  duration: number;
  step?: RouteStep;
};

// Combine consecutive walking steps
export const combineRouteSteps = (steps: RouteStep[]): CombinedStep[] => {
  const combinedSteps: CombinedStep[] = [];

  // Log raw steps before processing
  // console.log('[NAV COMBINE] 🔍 Raw steps count:', steps.length);
  // steps.forEach((step, idx) => {
  //   console.log(`[NAV COMBINE] Step ${idx + 1}: travelMode=${step.travelMode}, distance=${step.distanceMeters}, transitDetails=${!!step.transitDetails}, instruction=${step.navigationInstruction?.instructions || 'N/A'}`);
  // });

  let i = 0;
  while (i < steps.length) {
    const step = steps[i];

    // Safety check: ensure step exists and has required properties
    if (!step) {
      i++;
      continue;
    }

    // Check if this is a waypoint marker (no transitDetails, zero distance, TRANSIT mode)
    const isWaypointMarker = step.travelMode === 'TRANSIT' && !step.transitDetails && step.distanceMeters === 0;

    if (isWaypointMarker) {
      // console.log('[NAV COMBINE] 🎯 Found waypoint marker at step', i + 1);
      // Add waypoint marker as separate step
      combinedSteps.push({
        type: 'WAYPOINT',
        duration: 0,
        step,
      });
      i++;
    } else if (step.travelMode === 'WALK') {
      // Collect all consecutive walk steps (but stop at waypoint markers)
      let totalDuration = step.staticDuration ? durationToMinutes(step.staticDuration) : 0;

      let j = i + 1;
      while (j < steps.length && steps[j] && steps[j].travelMode === 'WALK') {
        totalDuration += steps[j].staticDuration ? durationToMinutes(steps[j].staticDuration) : 0;
        j++;
      }

      combinedSteps.push({
        type: 'WALK',
        duration: totalDuration,
      });

      i = j; // Skip all the walk steps we just combined
    } else {
      combinedSteps.push({
        type: 'TRANSIT',
        duration: step.staticDuration ? durationToMinutes(step.staticDuration) : 0,
        step,
      });
      i++;
    }
  }

  return combinedSteps;
};
