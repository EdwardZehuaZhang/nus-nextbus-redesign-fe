import React, { useEffect, useState } from 'react';
import { Animated, Keyboard } from 'react-native';

import { useKeyboardAwareInteraction } from '@/lib/hooks/use-keyboard-aware-interaction';
import { getRecentSearches } from '@/lib/storage/recent-searches';

import { SEARCH_PANEL_HEIGHT } from '../constants';
import type { LocationItem, PanelState, SearchMode, SetState } from '../types';
import { useDragHandlers } from './use-drag-handlers';

export const useSearchSheet = () => {
  // Search panel state - using a single state to track panel position
  const [panelState, setPanelState] = useState<PanelState>('closed');
  const [searchText, setSearchText] = useState('');
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [searchMode, setSearchMode] = useState<SearchMode>('origin'); // Track what we're selecting
  const [activeStopId, setActiveStopId] = useState<string | null>(null); // Track which stop is being edited
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [editingOriginalText, setEditingOriginalText] = useState('');
  const [searchSelection, setSearchSelection] = useState<{ start: number; end: number } | undefined>(undefined);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const isSearchModeActive = panelState !== 'closed' || isKeyboardVisible;

  // Animation for search panel slide up
  const searchPanelAnimation = React.useRef(new Animated.Value(0)).current;

  // Use drag handlers for the bottom sheet
  const effectiveMinHeight = isSearchModeActive ? SEARCH_PANEL_HEIGHT : 5;
  const effectiveMaxHeight = isSearchModeActive ? SEARCH_PANEL_HEIGHT : 75;
  const {
    containerHeight,
    handleDrag,
    handleDragMove,
    handleDragEnd,
    handleTap,
    dragStartY,
    dragStartTime,
    isDragging,
    snapToHeight,
    constants: { MAX_HEIGHT, DEFAULT_HEIGHT },
  } = useDragHandlers({ minHeight: effectiveMinHeight, defaultHeight: 39, maxHeight: effectiveMaxHeight });

  const isPanelExpanded = isSearchModeActive || containerHeight >= MAX_HEIGHT - 1;

  const resetEditingState = React.useCallback(() => {
    setEditingLocationId(null);
    setEditingOriginalText('');
    setActiveStopId(null);
  }, []);

  // Always expand sheet when entering search/animating state
  useEffect(() => {
    if (panelState === 'animating' || panelState === 'expanded') {
      snapToHeight(SEARCH_PANEL_HEIGHT);
    } else if (panelState === 'closing') {
      snapToHeight(DEFAULT_HEIGHT, () => {
        setPanelState('closed');
      });
    }
  }, [panelState, SEARCH_PANEL_HEIGHT, snapToHeight, DEFAULT_HEIGHT]);

  // Clear selection state when panel fully closes
  useEffect(() => {
    if (panelState === 'closed') {
      resetEditingState();
    }
  }, [panelState, resetEditingState]);

  // Keep sheet above keyboard and dismiss on first tap
  // Disable autoExpand when search mode is active since height is CSS-fixed
  useKeyboardAwareInteraction({
    autoExpand: !isSearchModeActive,
    maxHeight: MAX_HEIGHT,
    snapToHeight,
    onKeyboardShow: (height) => {
      setIsKeyboardVisible(true);
      setKeyboardHeight(height);
    },
    onKeyboardHide: () => {
      setIsKeyboardVisible(false);
      setKeyboardHeight(0);
    },
  });

  // If min height increases (non-search mode), snap up to avoid being stuck below default
  // Skip in search mode since height is CSS-fixed and doesn't depend on containerHeight
  useEffect(() => {
    if (!isSearchModeActive && containerHeight < effectiveMinHeight) {
      snapToHeight(Math.max(effectiveMinHeight, DEFAULT_HEIGHT));
    }
  }, [isSearchModeActive, containerHeight, effectiveMinHeight, DEFAULT_HEIGHT, snapToHeight]);

  const closeSearchPanel = React.useCallback(() => {
    resetEditingState();
    setSearchText('');
    setSearchSelection(undefined);
    if (panelState !== 'closed') {
      setPanelState('closing');
    }
    requestAnimationFrame(() => {
      Keyboard.dismiss();
    });
  }, [resetEditingState, panelState]);

  const startEditingLocation = React.useCallback((location: LocationItem) => {
    if (editingLocationId === location.id) {
      closeSearchPanel();
      return;
    }
    const mode = location.type === 'stop' ? 'stop' : location.type === 'destination' ? 'destination' : 'origin';
    setSearchMode(mode);
    if (location.type === 'stop') {
      setActiveStopId(location.id);
    } else {
      setActiveStopId(null);
    }
    setEditingLocationId(location.id);
    const currentText = location.text || '';
    setEditingOriginalText(currentText);
    setSearchText(currentText);
    setSearchSelection({ start: 0, end: currentText.length });
    if (panelState !== 'expanded') {
      setPanelState('animating');
    }
    snapToHeight(MAX_HEIGHT);
  }, [MAX_HEIGHT, closeSearchPanel, editingLocationId, panelState, snapToHeight]);

  const setSearchTextAndSync = React.useCallback((text: string) => {
    if (searchSelection) {
      setSearchSelection(undefined);
    }
    setSearchText(text);
  }, [searchSelection]);

  return {
    panelState,
    setPanelState,
    searchText,
    setSearchText,
    recentSearches,
    setRecentSearches,
    searchMode,
    activeStopId,
    setActiveStopId,
    editingLocationId,
    editingOriginalText,
    searchSelection,
    setSearchSelection,
    keyboardHeight,
    isSearchModeActive,
    searchPanelAnimation,
    containerHeight,
    handleDrag,
    handleDragMove,
    handleDragEnd,
    handleTap,
    dragStartY,
    dragStartTime,
    isDragging,
    isPanelExpanded,
    snapToHeight,
    resetEditingState,
    closeSearchPanel,
    startEditingLocation,
    setSearchTextAndSync,
  };
};

export type SearchSheet = ReturnType<typeof useSearchSheet>;

export const useSearchPanelAnimation = (
  panelState: PanelState,
  searchPanelAnimation: Animated.Value,
  setPanelState: SetState<PanelState>
) => {
  // Animate search panel slide up/down based on panelState
  useEffect(() => {

    if (panelState === 'expanded') {
      // Already expanded, don't re-animate
      return;
    }

    if (panelState === 'animating') {
      // Start animation to expand
      Animated.spring(searchPanelAnimation, {
        toValue: 1,
        useNativeDriver: false,
        tension: 65,
        friction: 10,
        velocity: 2,
      }).start(() => {
        // Mark as fully expanded after animation completes
        setPanelState('expanded');
      });
    } else if (panelState === 'closed') {
      // Animate back to closed
      Animated.spring(searchPanelAnimation, {
        toValue: 0,
        useNativeDriver: false,
        tension: 65,
        friction: 10,
        velocity: 2,
      }).start(() => {
      });
    }
  }, [panelState, searchPanelAnimation]);
};

export const useRecentSearchesLoader = (setRecentSearches: SetState<any[]>) => {
  // Load recent searches on component mount
  useEffect(() => {
    const loadRecentSearches = () => {
      const stored = getRecentSearches();
      setRecentSearches(stored);
    };
    loadRecentSearches();
  }, []);
};
