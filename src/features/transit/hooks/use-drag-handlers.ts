import React from 'react';
import { Animated, Dimensions, Keyboard } from 'react-native';

import { useKeyboardAwareInteraction } from '@/lib/hooks/use-keyboard-aware-interaction';

/* eslint-disable max-lines-per-function */
export const useDragHandlers = () => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isSearchMode, setIsSearchMode] = React.useState(false);
  const screenHeight = Dimensions.get('window').height;
  // Convert percentage heights to pixels for native driver support
  const MIN_HEIGHT_PX = Math.round(screenHeight * 0.1); // 10%
  const MAX_HEIGHT_PX = Math.round(screenHeight * 0.92); // 92%
  const DEFAULT_HEIGHT_PX = Math.round(screenHeight * 0.45); // 45%

  const [containerHeight, setContainerHeight] =
    React.useState(DEFAULT_HEIGHT_PX);
  const [tempHeight, setTempHeight] = React.useState<number | null>(null);
  const [keyboardHeight, setKeyboardHeight] = React.useState(0);
  const translateY = React.useRef(new Animated.Value(0)).current;
  const heightAnimation = React.useRef(
    new Animated.Value(DEFAULT_HEIGHT_PX)
  ).current;
  const backdropOpacity = React.useRef(new Animated.Value(0)).current;
  const startHeight = React.useRef(DEFAULT_HEIGHT_PX);
  const dragStartY = React.useRef(0);
  const dragStartTime = React.useRef(0);
  const isDragging = React.useRef(false);
  const lastDragUpdateTime = React.useRef(0); // For debouncing touch move events
  const [isSearchModeExiting, setIsSearchModeExiting] = React.useState(false);
  const exitSearchTimeoutRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const isSearchModeRef = React.useRef(false);
  const isDragLockedRef = React.useRef(false);
  const dragStartStateRef = React.useRef<'MIN' | 'DEFAULT' | 'MAX'>('DEFAULT');
  const keyboardTimeoutRef = React.useRef<
    ReturnType<typeof setTimeout> | undefined
  >(undefined);

  React.useEffect(() => {
    isSearchModeRef.current = isSearchMode;
  }, [isSearchMode]);
  const ignoreSearchPressRef = React.useRef(false);
  const ignoreSearchTimeoutRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);

  useKeyboardAwareInteraction({
    autoExpand: true,
    maxHeight: MAX_HEIGHT_PX,
    snapToHeight: (targetHeight) => {
      setIsCollapsed(false);
      setTempHeight(null);
      Animated.spring(heightAnimation, {
        toValue: targetHeight,
        useNativeDriver: false,
        tension: 50,
        friction: 8,
      }).start(() => {
        setContainerHeight(targetHeight);
      });
    },
    onKeyboardShow: (height) => {
      setKeyboardHeight(height);
    },
    onKeyboardHide: () => {
      setKeyboardHeight(0);
    },
  });

  const resetToDefault = React.useCallback(() => {
    setIsSearchMode(false);
    setIsCollapsed(false);
    setTempHeight(null);
    setKeyboardHeight(0);
    setContainerHeight(DEFAULT_HEIGHT_PX);
    heightAnimation.setValue(DEFAULT_HEIGHT_PX);
    backdropOpacity.setValue(0);
    translateY.setValue(0);
  }, [backdropOpacity, heightAnimation, translateY, DEFAULT_HEIGHT_PX]);

  React.useEffect(() => {
    return () => {
      if (keyboardTimeoutRef.current) {
        clearTimeout(keyboardTimeoutRef.current);
      }
      if (exitSearchTimeoutRef.current) {
        clearTimeout(exitSearchTimeoutRef.current);
        exitSearchTimeoutRef.current = null;
      }
    };
  }, []);

  React.useEffect(() => {
    return () => {
      if (ignoreSearchTimeoutRef.current) {
        clearTimeout(ignoreSearchTimeoutRef.current);
        ignoreSearchTimeoutRef.current = null;
      }
    };
  }, []);

  const handleDragMove = React.useCallback(
    (dy: number) => {
      // Don't allow dragging while search mode is exiting
      if (isDragLockedRef.current) {
        console.log('[DRAG] 🔒 Drag locked during search exit');
        return;
      }

      // Debounce: skip frame if less than 16ms has passed (roughly 60fps frame rate)
      const now = Date.now();
      if (now - lastDragUpdateTime.current < 8) {
        return; // Skip this update
      }
      lastDragUpdateTime.current = now;

      // Store the starting height and state when drag begins
      if (tempHeight === null) {
        startHeight.current = containerHeight;
        // Determine which state we're starting from
        if (Math.abs(containerHeight - MIN_HEIGHT_PX) < 10) {
          dragStartStateRef.current = 'MIN';
        } else if (Math.abs(containerHeight - MAX_HEIGHT_PX) < 10) {
          dragStartStateRef.current = 'MAX';
        } else {
          dragStartStateRef.current = 'DEFAULT';
        }
        console.log('[DRAG] 📍 Starting from:', dragStartStateRef.current);
      }

      // Calculate new height in pixels directly (no percentage conversion needed)
      let newHeight = startHeight.current - dy;

      // Clamp between MIN and MAX
      newHeight = Math.max(MIN_HEIGHT_PX, Math.min(MAX_HEIGHT_PX, newHeight));

      setTempHeight(newHeight);
      setContainerHeight(newHeight);

      // Update heightAnimation to keep it in sync - no expensive string conversion
      heightAnimation.setValue(newHeight);
    },
    [containerHeight, tempHeight, MIN_HEIGHT_PX, MAX_HEIGHT_PX, heightAnimation]
  );

  const handleDrag = React.useCallback(
    (gestureState: { dy: number; vy: number }) => {
      // Don't snap while locked
      if (isDragLockedRef.current) {
        console.log('[DRAG] 🔒 Snap locked during search exit');
        return;
      }

      const currentHeight = tempHeight ?? containerHeight;
      const { vy } = gestureState;
      const dragDirection = vy < 0 ? 'UP' : 'DOWN'; // negative = up, positive = down

      let targetHeight: number;
      let collapsed = false;

      console.log(
        '[DRAG] 🎯 Direction:',
        dragDirection,
        'From state:',
        dragStartStateRef.current,
        'Current height:',
        currentHeight
      );

      // Hard-coded state transition logic based on starting state and direction
      if (dragStartStateRef.current === 'DEFAULT') {
        if (dragDirection === 'UP') {
          targetHeight = MAX_HEIGHT_PX;
          collapsed = false;
          console.log('[DRAG] DEFAULT + UP → MAX');
        } else {
          targetHeight = MIN_HEIGHT_PX;
          collapsed = true;
          console.log('[DRAG] DEFAULT + DOWN → MIN');
        }
      } else if (dragStartStateRef.current === 'MAX') {
        if (dragDirection === 'DOWN') {
          targetHeight = DEFAULT_HEIGHT_PX;
          collapsed = false;
          console.log('[DRAG] MAX + DOWN → DEFAULT');
        } else {
          // Dragging up from MAX, stay at MAX or go higher
          targetHeight = MAX_HEIGHT_PX;
          collapsed = false;
          console.log('[DRAG] MAX + UP → MAX (stay)');
        }
      } else if (dragStartStateRef.current === 'MIN') {
        if (dragDirection === 'UP') {
          targetHeight = DEFAULT_HEIGHT_PX;
          collapsed = false;
          console.log('[DRAG] MIN + UP → DEFAULT');
        } else {
          // Dragging down from MIN, stay at MIN
          targetHeight = MIN_HEIGHT_PX;
          collapsed = true;
          console.log('[DRAG] MIN + DOWN → MIN (stay)');
        }
      } else {
        // Fallback: snap to nearest state for pass-through cases
        const distToMin = Math.abs(currentHeight - MIN_HEIGHT_PX);
        const distToDefault = Math.abs(currentHeight - DEFAULT_HEIGHT_PX);
        const distToMax = Math.abs(currentHeight - MAX_HEIGHT_PX);
        const minDist = Math.min(distToMin, distToDefault, distToMax);

        if (minDist === distToMin) {
          targetHeight = MIN_HEIGHT_PX;
          collapsed = true;
        } else if (minDist === distToDefault) {
          targetHeight = DEFAULT_HEIGHT_PX;
          collapsed = false;
        } else {
          targetHeight = MAX_HEIGHT_PX;
          collapsed = false;
        }
        console.log(
          '[DRAG] Fallback: snapping to nearest, target:',
          targetHeight
        );
      }

      setContainerHeight(targetHeight);
      setIsCollapsed(collapsed);
      setTempHeight(null);

      // Smoothly animate to target height
      // Note: useNativeDriver: false because height is not supported by native driver
      // But other optimizations (debouncing, memoization) make this fast enough
      Animated.spring(heightAnimation, {
        toValue: targetHeight,
        useNativeDriver: false,
        tension: 50,
        friction: 8,
      }).start();
    },
    [
      tempHeight,
      containerHeight,
      MIN_HEIGHT_PX,
      MAX_HEIGHT_PX,
      DEFAULT_HEIGHT_PX,
      heightAnimation,
    ]
  );

  const handleDragEnd = () => {
    // Do nothing - all snapping logic is handled in handleDrag
    // This is called after handleDrag by the Frame component
    // We don't want to override the snap decision made in handleDrag
  };

  const handleTap = () => {
    // Get the current animation value
    const currentHeight = (heightAnimation as any)._value;
    console.log(
      '[TAP] 👆 Frame tapped - Current height:',
      currentHeight,
      'MIN:',
      MIN_HEIGHT_PX,
      'MAX:',
      MAX_HEIGHT_PX
    );

    // Only snap to DEFAULT if at MIN or MAX
    if (Math.abs(currentHeight - MIN_HEIGHT_PX) < 10) {
      // At MIN_HEIGHT - snap to DEFAULT
      console.log('[TAP] 📍 At MIN - Snapping to DEFAULT');
      setContainerHeight(DEFAULT_HEIGHT_PX);
      setIsCollapsed(false);
      setTempHeight(null);
      Animated.spring(heightAnimation, {
        toValue: DEFAULT_HEIGHT_PX,
        useNativeDriver: false,
        tension: 50,
        friction: 8,
      }).start();
    } else if (Math.abs(currentHeight - MAX_HEIGHT_PX) < 10) {
      // At MAX_HEIGHT - snap to DEFAULT
      console.log('[TAP] 📍 At MAX - Snapping to DEFAULT');
      setContainerHeight(DEFAULT_HEIGHT_PX);
      setIsCollapsed(false);
      setTempHeight(null);
      Animated.spring(heightAnimation, {
        toValue: DEFAULT_HEIGHT_PX,
        useNativeDriver: false,
        tension: 50,
        friction: 8,
      }).start();
    } else {
      // In between - do nothing
      console.log('[TAP] 🔇 At intermediate height - Ignoring tap');
    }
  };

  const handleExpandSheet = React.useCallback(() => {
    console.log('[EXPAND] 📈 Expanding to DEFAULT');
    setContainerHeight(DEFAULT_HEIGHT_PX);
    setIsCollapsed(false);
    setTempHeight(null);
    Animated.spring(heightAnimation, {
      toValue: DEFAULT_HEIGHT_PX,
      useNativeDriver: false,
      tension: 50,
      friction: 8,
    }).start();
  }, [DEFAULT_HEIGHT_PX, heightAnimation]);

  const handleEnterSearchMode = React.useCallback(() => {
    if (isSearchModeExiting) {
      console.log('[TRANSIT SEARCH] ⛔️ Enter blocked (exiting)');
      return;
    }
    if (ignoreSearchPressRef.current) {
      console.log('[TRANSIT SEARCH] ⛔️ Enter blocked (guard)');
      return;
    }
    console.log('[TRANSIT SEARCH] ✅ Enter search mode');
    // Check current panel height
    const currentHeight = (heightAnimation as any)._value;

    setIsSearchMode(true);
    setIsCollapsed(false);

    // If panel is already at MAX_HEIGHT (fully expanded), skip height animation
    if (currentHeight >= MAX_HEIGHT_PX - 10) {
      // Allow 10 pixel tolerance
      // Just fade in backdrop without height animation - use native driver
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true, // opacity supported by native driver
      }).start();
      return;
    }

    // Animate height expansion and backdrop in parallel for smoother feel
    Animated.parallel([
      Animated.spring(heightAnimation, {
        toValue: MAX_HEIGHT_PX,
        useNativeDriver: false, // height not supported by native driver
        tension: 50,
        friction: 8,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true, // opacity supported by native driver
      }),
    ]).start(() => {
      setContainerHeight(MAX_HEIGHT_PX);
    });
  }, [isSearchModeExiting, MAX_HEIGHT_PX, heightAnimation, backdropOpacity]);

  const handleExitSearchMode = React.useCallback(() => {
    Keyboard.dismiss();
    console.log('[TRANSIT SEARCH] 🚪 Exit search mode');
    console.log(
      '[TRANSIT SEARCH] 📍 Height before exit:',
      (heightAnimation as any)._value
    );
    // Lock dragging during exit transition
    isDragLockedRef.current = true;
    setIsSearchModeExiting(true);
    setIsSearchMode(false);
    setIsCollapsed(false);
    setTempHeight(null);
    setContainerHeight(DEFAULT_HEIGHT_PX);
    setKeyboardHeight(0);

    // Stop any ongoing animations and reset values immediately
    heightAnimation.stopAnimation();
    backdropOpacity.stopAnimation();
    translateY.stopAnimation();
    heightAnimation.setValue(DEFAULT_HEIGHT_PX);
    backdropOpacity.setValue(0);
    translateY.setValue(0);
    console.log('[TRANSIT SEARCH] 📍 Height reset to default');

    // Parallel animations for smoother exit transition (duration reduced for snappier feel)
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true, // opacity supported by native driver
      }),
      Animated.spring(heightAnimation, {
        toValue: DEFAULT_HEIGHT_PX,
        useNativeDriver: false, // height not supported by native driver
        tension: 50,
        friction: 8,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: false, // keep consistent with height animation
      }),
    ]).start(() => {
      setContainerHeight(DEFAULT_HEIGHT_PX);
      isDragLockedRef.current = false;
      setIsSearchModeExiting(false);
      console.log('[TRANSIT SEARCH] 🔓 Drag unlocked');
    });
  }, [DEFAULT_HEIGHT_PX, heightAnimation, backdropOpacity, translateY]);

  const handleDragStart = (e: any) => {
    const touch = e.nativeEvent?.touches?.[0];
    if (touch) {
      dragStartY.current = touch.pageY;
      dragStartTime.current = Date.now();
      isDragging.current = true;
    }
  };

  const handleDragMoveWrapper = (e: any) => {
    if (!isDragging.current) return;
    const touch = e.nativeEvent?.touches?.[0];
    if (touch) {
      const dy = touch.pageY - dragStartY.current;
      handleDragMove(dy);
    }
  };

  const handleDragEndWrapper = (e: any) => {
    if (!isDragging.current) return;
    const touch = e.nativeEvent?.changedTouches?.[0];
    if (touch) {
      const dy = touch.pageY - dragStartY.current;
      const duration = Date.now() - dragStartTime.current;
      const velocity = dy / Math.max(duration, 16); // Prevent division by zero
      isDragging.current = false;

      // Only snap if drag distance is significant (> 20px)
      // This prevents content resizing (like selection borders) from triggering snaps
      if (Math.abs(dy) > 20) {
        console.log('[DRAG] 📏 Drag distance:', Math.abs(dy), '- Snapping');
        handleDrag({ dy, vy: velocity });
      } else {
        console.log(
          '[DRAG] 📏 Drag distance:',
          Math.abs(dy),
          '- Too small, ignoring'
        );
      }
      handleDragEnd();
    }
  };

  // Use cached animated style to avoid re-computing on every render
  // Keep sheet animations on JS driver since height is not supported natively
  const animatedStyle = React.useMemo(
    () => ({
      height: heightAnimation,
    }),
    [heightAnimation]
  );

  return {
    isCollapsed,
    isSearchMode,
    isSearchModeExiting,
    containerHeight,
    handleDrag,
    handleDragMove,
    handleDragEnd,
    handleTap,
    handleExpandSheet,
    handleEnterSearchMode,
    handleExitSearchMode,
    handleDragStart,
    handleDragMoveWrapper,
    handleDragEndWrapper,
    animatedStyle,
    backdropOpacity,
    heightAnimation,
    keyboardHeight,
    MIN_HEIGHT: MIN_HEIGHT_PX,
    MAX_HEIGHT: MAX_HEIGHT_PX,
    resetToDefault,
  };
};
