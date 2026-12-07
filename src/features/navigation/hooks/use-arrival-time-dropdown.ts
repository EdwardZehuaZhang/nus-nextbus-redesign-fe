import { useEffect } from 'react';

import type { SetState } from '../types';

export const useDismissArrivalDropdownOnOutsideClick = (
  showArrivalTimeDropdown: boolean,
  setShowArrivalTimeDropdown: SetState<boolean>
) => {
  // Close arrival time dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (showArrivalTimeDropdown) {
        setShowArrivalTimeDropdown(false);
      }
    };

    if (showArrivalTimeDropdown && typeof document !== 'undefined') {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showArrivalTimeDropdown]);
};
