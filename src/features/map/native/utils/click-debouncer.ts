/**
 * Utility function to debounce click handling
 * Prevents rapid successive clicks from being processed
 */
export const createClickDebouncer = (delayMs: number = 300) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastClickTime = 0;
  
  return {
    execute: (callback: () => void) => {
      try {
        const now = Date.now();
        const timeSinceLastClick = now - lastClickTime;
        
        console.log(`[ClickDebouncer] Click detected. Time since last: ${timeSinceLastClick}ms`);
        
        if (timeoutId) {
          clearTimeout(timeoutId);
          console.log('[ClickDebouncer] Cleared pending debounce timeout');
        }
        
        lastClickTime = now;
        
        if (timeSinceLastClick < delayMs) {
          console.log(`[ClickDebouncer] Click too rapid (${timeSinceLastClick}ms < ${delayMs}ms), debouncing...`);
          timeoutId = setTimeout(() => {
            console.log('[ClickDebouncer] Debounce delay passed, executing callback');
            try {
              callback();
            } catch (error) {
              console.error('[ClickDebouncer] Error in callback:', error);
            }
            timeoutId = null;
          }, delayMs - timeSinceLastClick);
        } else {
          console.log('[ClickDebouncer] Sufficient time passed, executing immediately');
          try {
            callback();
          } catch (error) {
            console.error('[ClickDebouncer] Error in callback:', error);
          }
          timeoutId = null;
        }
      } catch (error) {
        console.error('[ClickDebouncer] Error in execute:', error);
      }
    },
    cancel: () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
        console.log('[ClickDebouncer] Cancelled pending callback');
      }
    }
  };
};
