import { useFocusEffect } from '@react-navigation/native';
import React, { useEffect, useTransition } from 'react';

import type { SetState } from '../types';

export const useDeferredDataFetch = (
  setIsNavigationReady: SetState<boolean>,
  setShouldFetchData: SetState<boolean>
) => {
  const [, startTransition] = useTransition();

  // OPTIMIZATION: Defer data fetching to after page renders
  // This ensures the page slides in instantly without blocking on API calls
  useEffect(() => {
    setIsNavigationReady(true);
    // Start data fetching after next render using startTransition
    startTransition(() => {
      setShouldFetchData(true);
    });
  }, [startTransition]);
};

export const useResetCenterOnFocus = (setForceResetCenter: SetState<boolean>) => {
  useFocusEffect(
    React.useCallback(() => {
      setForceResetCenter(true);
      // Keep forceResetCenter true for long enough for animation to complete (100ms animation + buffer)
      const timeoutId = setTimeout(() => setForceResetCenter(false), 300);
      return () => clearTimeout(timeoutId);
    }, [])
  );
};
