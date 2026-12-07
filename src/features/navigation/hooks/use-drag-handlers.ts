import React from 'react';
import { Animated, Dimensions, Platform } from 'react-native';

// Custom hook for drag handlers (similar to transit page)
export const useDragHandlers = (config?: {
  minHeight?: number;
  defaultHeight?: number;
  maxHeight?: number;
}) => {
  const initialDefault = config?.defaultHeight ?? 39;
  const MIN_HEIGHT = config?.minHeight ?? 5; // Minimum height - just frame visible
  const MAX_HEIGHT = config?.maxHeight ?? 75; // Maximum height - reduced to better fit content
  const DEFAULT_HEIGHT = config?.defaultHeight ?? 39; // Default state

  const [containerHeight, setContainerHeight] = React.useState(DEFAULT_HEIGHT); // Start at default
  const [tempHeight, setTempHeight] = React.useState<number | null>(null);
  const startHeight = React.useRef(DEFAULT_HEIGHT);
  const dragStartY = React.useRef(0);
  const dragStartTime = React.useRef(0);
  const isDragging = React.useRef(false);
  const heightAnimation = React.useRef(new Animated.Value(initialDefault)).current;

  // Animate to target height smoothly
  const animateToHeight = (targetHeight: number, onComplete?: () => void) => {
    Animated.spring(heightAnimation, {
      toValue: targetHeight,
      useNativeDriver: false,
      tension: 80,
      friction: 12,
    }).start(() => {
      if (onComplete) onComplete();
    });
  };

  // Listen to animation value changes and update state
  React.useEffect(() => {
    const listenerId = heightAnimation.addListener(({ value }) => {
      setContainerHeight(value);
    });
    return () => heightAnimation.removeListener(listenerId);
  }, [heightAnimation]);

  const handleDragMove = (dy: number) => {
    // Store the starting height when drag begins
    if (tempHeight === null) {
      startHeight.current = containerHeight;
    }

    // Get screen height - use Dimensions for React Native
    const screenHeight = Platform.OS === 'web' 
      ? (typeof window !== 'undefined' ? window.innerHeight : 800)
      : Dimensions.get('window').height;

    const heightChange = (dy / screenHeight) * 100;

    // Calculate new height (dragging down increases dy, so we subtract)
    let newHeight = startHeight.current - heightChange;

    // Clamp between MIN and MAX
    newHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, newHeight));

    setTempHeight(newHeight);
    setContainerHeight(newHeight);
    heightAnimation.setValue(newHeight);
  };

  const handleDrag = (gestureState: { dy: number; vy: number }) => {
    // This is called on drag end with velocity
    const currentHeight = tempHeight ?? containerHeight;
    const { dy, vy } = gestureState;

    // Consider velocity for more natural snapping
    // Negative dy means dragging up, positive means dragging down
    // Negative vy means fast upward movement, positive means fast downward

    let targetHeight = DEFAULT_HEIGHT;


    // Smart snapping based on current position and velocity
    // Three states: MIN (5%) -> DEFAULT (39%) -> MAX (75%)

    if (Math.abs(vy) > 0.8) {
      // Fast swipe detected (increased threshold for more deliberate swipes)
      if (vy < 0) {
        // Fast upward swipe
        if (currentHeight < DEFAULT_HEIGHT - 5) {
          // From collapsed/below DEFAULT - snap to DEFAULT
          targetHeight = DEFAULT_HEIGHT;
        } else if (currentHeight < DEFAULT_HEIGHT + 10) {
          // From around DEFAULT - snap to MAX
          targetHeight = MAX_HEIGHT;
        } else {
          // Already above DEFAULT - snap to MAX
          targetHeight = MAX_HEIGHT;
        }
      } else {
        // Fast downward swipe
        if (currentHeight > DEFAULT_HEIGHT + 10) {
          // From well above DEFAULT - snap to DEFAULT
          targetHeight = DEFAULT_HEIGHT;
        } else {
          // From DEFAULT or below - snap to MIN
          targetHeight = MIN_HEIGHT;
        }
      }
    } else {
      // Slow drag - snap based on position with wider zones
      const midLower = (MIN_HEIGHT + DEFAULT_HEIGHT) / 2; // ~22%
      const midUpper = (DEFAULT_HEIGHT + MAX_HEIGHT) / 2; // ~57%

      if (currentHeight < midLower) {
        targetHeight = MIN_HEIGHT;
      } else if (currentHeight > midUpper) {
        targetHeight = MAX_HEIGHT;
      } else {
        targetHeight = DEFAULT_HEIGHT;
      }
    }

    animateToHeight(targetHeight);
    setTempHeight(null);
  };

  const handleDragEnd = () => {
    // Do nothing - all snapping logic is handled in handleDrag
    // This is called after handleDrag by the Frame component
    // We don't want to override the snap decision made in handleDrag
  };

  const handleTap = () => {
    // Get the current animation value
    const currentHeight = (heightAnimation as any)._value;
    console.log('[NAV TAP] Frame tapped - Current height:', currentHeight, 'MIN:', MIN_HEIGHT, 'MAX:', MAX_HEIGHT);

    // Only snap to DEFAULT if at MIN or MAX
    if (Math.abs(currentHeight - MIN_HEIGHT) < 1) {
      // At MIN_HEIGHT - snap to DEFAULT
      console.log('[NAV TAP] At MIN - Snapping to DEFAULT');
      setTempHeight(null);
      animateToHeight(DEFAULT_HEIGHT);
    } else if (Math.abs(currentHeight - MAX_HEIGHT) < 1) {
      // At MAX_HEIGHT - snap to DEFAULT
      console.log('[NAV TAP] At MAX - Snapping to DEFAULT');
      setTempHeight(null);
      animateToHeight(DEFAULT_HEIGHT);
    } else {
      // In between - do nothing
      console.log('[NAV TAP] At intermediate height - Ignoring tap');
    }
  };

  const snapToHeight = (targetHeight: number, onComplete?: () => void) => {
    setTempHeight(null);
    animateToHeight(targetHeight, onComplete);
  };

  return {
    containerHeight,
    handleDrag,
    handleDragMove,
    handleDragEnd,
    handleTap,
    dragStartY,
    dragStartTime,
    isDragging,
    snapToHeight,
    constants: { MIN_HEIGHT, MAX_HEIGHT, DEFAULT_HEIGHT },
  };
};
