import React, { useEffect, useRef, useState } from 'react';

// Extend HTMLElement for Google Places UI Kit custom elements
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'gmp-place-details-compact': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-details-place-request': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-content-config': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-standard-content': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-display-name': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-formatted-address': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-rating': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-opening-hours': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
      'gmp-place-photo-gallery': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}

// PlaceDetailsCompact Component using Google Places UI Kit
export const PlaceDetailsCompact: React.FC<{
  placeId: string;
  onClose: () => void;
  onDirections?: (placeId: string) => void;
  colorMode?: 'light' | 'dark';
  onLoadingChange?: (loading: boolean) => void;
}> = ({ placeId, onClose, onDirections, colorMode = 'light', onLoadingChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const placeDetailsRef = useRef<HTMLElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const [containerHeight, setContainerHeight] = useState<number>(80);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  console.log('[PlaceDetailsCompact] Rendering with placeId:', placeId, 'colorMode:', colorMode);

  useEffect(() => {
    console.log('[PlaceDetailsCompact] useEffect triggered, placeId:', placeId);
    
    // Reset loading state when placeId changes
    setIsLoading(true);
    onLoadingChange?.(true);
    
    if (
      !containerRef.current ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      console.log('[PlaceDetailsCompact] Not ready:', {
        hasContainer: !!containerRef.current,
        hasWindow: typeof window !== 'undefined',
        hasGoogle: typeof window !== 'undefined' && !!window.google,
      });
      return;
    }

    // Dynamically create the place details element
    const loadPlacesLibrary = async () => {
      try {
        console.log('[PlaceDetailsCompact] Loading places library...');
        // Import the places library
        await google.maps.importLibrary('places');
        console.log('[PlaceDetailsCompact] Places library loaded');

        // Create the custom elements
        const placeDetails = document.createElement(
          'gmp-place-details-compact'
        ) as HTMLElement;
        const placeRequest = document.createElement(
          'gmp-place-details-place-request'
        ) as HTMLElement;
        const contentConfig = document.createElement(
          'gmp-place-content-config'
        ) as HTMLElement;

        // Add all content elements from the example
        const media = document.createElement('gmp-place-media');
        media.setAttribute('lightbox-preferred', '');
        
        const rating = document.createElement('gmp-place-rating');
        const type = document.createElement('gmp-place-type');
        const price = document.createElement('gmp-place-price');
        const accessibleEntrance = document.createElement('gmp-place-accessible-entrance-icon');
        const openNowStatus = document.createElement('gmp-place-open-now-status');
        
        const attribution = document.createElement('gmp-place-attribution');
        attribution.setAttribute('light-scheme-color', 'gray');
        attribution.setAttribute('dark-scheme-color', 'white');
        
        contentConfig.appendChild(media);
        contentConfig.appendChild(rating);
        contentConfig.appendChild(type);
        contentConfig.appendChild(price);
        contentConfig.appendChild(accessibleEntrance);
        contentConfig.appendChild(openNowStatus);
        contentConfig.appendChild(attribution);

        console.log('[PlaceDetailsCompact] Setting place ID:', placeId);
        // Set the place ID
        placeRequest.setAttribute('place', placeId);

        // Append elements
        placeDetails.appendChild(placeRequest);
        placeDetails.appendChild(contentConfig);

        // Set attributes
        placeDetails.setAttribute('orientation', 'horizontal');
        placeDetails.setAttribute('truncation-preferred', '');
        
        // Force light mode using CSS (per documentation)
        placeDetails.style.colorScheme = 'light';

        // Clear and append to container
        if (containerRef.current) {
          console.log('[PlaceDetailsCompact] Appending to container');
          containerRef.current.innerHTML = '';
          containerRef.current.appendChild(placeDetails);
          placeDetailsRef.current = placeDetails;
          console.log('[PlaceDetailsCompact] Successfully created place details UI');
          
          // Observe the actual place details element height, not the container
          resizeObserverRef.current = new ResizeObserver((entries) => {
            for (const entry of entries) {
              const height = entry.contentRect.height;
              console.log('[PlaceDetailsCompact] Place details element height changed to:', height);
              setContainerHeight(height);
            }
          });
          
          // Observe the actual gmp-place-details-compact element
          resizeObserverRef.current.observe(placeDetails);
          
          // Set loading to false once the element is appended
          setIsLoading(false);
          onLoadingChange?.(false);
          
          // Wait for the component to render, then hide the attribution and link button
          setTimeout(() => {
            const hideElements = () => {
              // Find and hide the Google Maps attribution text and info button
              const attributionContainers = placeDetails.querySelectorAll('.container');
              attributionContainers.forEach((container) => {
                const attributionText = container.querySelector('.attribution-text');
                const infoButton = container.querySelector('.info-button');
                if (attributionText || infoButton) {
                  (container as HTMLElement).style.display = 'none';
                }
              });
              
              // Also try to hide by querying directly
              const attributionTexts = placeDetails.querySelectorAll('.attribution-text');
              const infoButtons = placeDetails.querySelectorAll('.info-button');
              attributionTexts.forEach((el) => {
                (el as HTMLElement).style.display = 'none';
                // Hide parent container too
                if (el.parentElement) {
                  (el.parentElement as HTMLElement).style.display = 'none';
                }
              });
              infoButtons.forEach((el) => {
                (el as HTMLElement).style.display = 'none';
                // Hide parent container too
                if (el.parentElement) {
                  (el.parentElement as HTMLElement).style.display = 'none';
                }
              });
            };
            
            // Try multiple times in case the content loads asynchronously
            hideElements();
            setTimeout(hideElements, 100);
            setTimeout(hideElements, 500);
          }, 100);
        }
      } catch (error) {
        console.error('[PlaceDetailsCompact] Error loading place details:', error);
      }
    };

    loadPlacesLibrary();

    return () => {
      console.log('[PlaceDetailsCompact] Cleaning up');
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [placeId, colorMode]);
  
  // Calculate button position based on actual place details height
  // Ensure the button stays within the panel (56px is close button + directions button height)
  // We want the button to be at the bottom but not overflow
  const buttonTopPosition = Math.min(containerHeight - 36, Math.max(56, containerHeight - 50));

  return (
    <div style={{ position: 'relative' }}>
      {/* Loading spinner overlay */}
      {isLoading && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '120px',
            backgroundColor: 'white',
            borderRadius: '8px',
            zIndex: 999998,
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #4285f4',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}
          />
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}
      
      {/* Place details container */}
      <div
        ref={containerRef}
        style={{
          minHeight: '80px',
          width: '100%',
          colorScheme: 'light',
          // Force white background using CSS custom property from documentation
          '--gmp-mat-color-surface': '#ffffff',
          '--gmp-mat-color-on-surface': '#000000',
          '--gmp-mat-color-on-surface-variant': '#666666',
        } as React.CSSProperties}
      />
      
      {/* Close button - positioned above the panel */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '10px',
          right: '8px',
          zIndex: 999999,
          background: 'rgba(255, 255, 255, 0.95)',
          border: 'none',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '18px',
          color: '#666',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(245, 245, 245, 0.95)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.95)';
        }}
      >
        ×
      </button>
      
      {/* Directions button - positioned dynamically based on container height */}
      {onDirections && (
        <button
          onClick={() => onDirections(placeId)}
          style={{
            position: 'absolute',
            top: `${buttonTopPosition}px`,
            right: '10px',
            zIndex: 999999,
            background: 'rgba(66, 133, 244, 0.95)',
            border: 'none',
            borderRadius: '20px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            color: 'white',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
            gap: '6px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(66, 133, 244, 1)';
            e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(66, 133, 244, 0.95)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.2)';
          }}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path
              d="M19.375 9.4984C19.3731 9.7625 19.2863 10.019 19.1275 10.23C18.9687 10.441 18.7462 10.5954 18.4929 10.6703L18.4773 10.675L12.3836 12.3812L10.6773 18.475L10.6726 18.4906C10.5976 18.7438 10.4432 18.9662 10.2323 19.125C10.0213 19.2838 9.76483 19.3706 9.50076 19.3726H9.47732C9.21837 19.375 8.96524 19.2958 8.75389 19.1462C8.54254 18.9965 8.38372 18.7841 8.29998 18.539L3.20311 4.79762C3.20146 4.79357 3.20015 4.78938 3.1992 4.78512C3.12303 4.56389 3.11048 4.32573 3.16297 4.09772C3.21546 3.86972 3.3309 3.66102 3.49613 3.49538C3.66137 3.32973 3.86978 3.21379 4.09766 3.16073C4.32553 3.10768 4.56373 3.11965 4.78514 3.19527L4.79764 3.19918L18.5414 8.29762C18.7902 8.38268 19.0054 8.54509 19.1553 8.76113C19.3053 8.97717 19.3823 9.23551 19.375 9.4984Z"
              fill="#FFFFFF"
            />
          </svg>
          Directions
        </button>
      )}
    </div>
  );
};
