import type { RouteStep } from '@/api';

import type { SetState } from '../types';
import { combineRouteSteps } from '../utils/combine-steps';
import { renderWalkStep, renderWaypointStep } from './google-step-renderers';
import { renderTransitStep } from './google-transit-step';

export const renderStepList = (
  steps: RouteStep[],
  currentDestination: string,
  expandedSteps: Record<number, boolean>,
  setExpandedSteps: SetState<Record<number, boolean>>
) => {
  // Safety check: ensure steps is an array
  if (!Array.isArray(steps) || steps.length === 0) {
    return null;
  }

  // Combine consecutive walking steps
  const combinedSteps = combineRouteSteps(steps);

  return combinedSteps.map((combinedStep, stepIndex) => {
    try {
      // Handle WAYPOINT type
      if (combinedStep.type === 'WAYPOINT') {
        return renderWaypointStep(combinedStep, stepIndex, combinedSteps.length);
      }

      if (combinedStep.type === 'WALK') {
        return renderWalkStep(combinedStep, stepIndex, combinedSteps.length);
      }

      // Transit step
      return renderTransitStep(
        combinedStep,
        stepIndex,
        combinedSteps.length,
        currentDestination,
        expandedSteps,
        setExpandedSteps
      );
    } catch (err) {
      return null;
    }
  });
};
