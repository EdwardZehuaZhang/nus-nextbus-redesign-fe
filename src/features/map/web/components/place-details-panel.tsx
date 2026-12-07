import React from 'react';

import { PlaceDetailsCompact } from '@/features/map/web/components/place-details-compact';
import { type CurrentMapType } from '@/features/map/web/types';
import { useLocation } from '@/lib/hooks/use-location';

export const PlaceDetailsPanel: React.FC<{
  selectedPlaceId: string;
  isPlaceLoading: boolean;
  currentMapType: CurrentMapType;
  userLocation: ReturnType<typeof useLocation>['coords'];
  onClose: () => void;
  onLoadingChange: (loading: boolean) => void;
}> = ({
  selectedPlaceId,
  isPlaceLoading,
  currentMapType,
  userLocation,
  onClose,
  onLoadingChange,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: '84px', // Position below map controls with increased spacing
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 999999,
        width: '90%',
        maxWidth: '400px',
        backgroundColor: currentMapType === 'dark' ? '#1e1e1e' : 'white',
        borderRadius: '12px',
        boxShadow: currentMapType === 'dark' 
          ? '0 4px 12px rgba(0, 0, 0, 0.5)' 
          : '0 4px 12px rgba(0, 0, 0, 0.15)',
        overflow: 'hidden',
        pointerEvents: 'auto',
        opacity: isPlaceLoading ? 0 : 1,
        transition: 'opacity 0.3s ease-in-out',
      }}
      onClick={() => console.log('[InteractiveMap] Place details container clicked')}
    >
      <PlaceDetailsCompact
        placeId={selectedPlaceId}
        colorMode="light"
        onClose={() => {
          console.log('[InteractiveMap] Close button clicked');
          onClose();
        }}
        onLoadingChange={(loading) => {
          console.log('[InteractiveMap] Loading state changed:', loading);
          onLoadingChange(loading);
        }}
        onDirections={async (placeId) => {
          console.log('[InteractiveMap] Directions button clicked for place:', placeId);
          
          try {
            // Fetch place details using Google Places API
            const { Place } = await google.maps.importLibrary('places') as google.maps.PlacesLibrary;
            const place = new Place({
              id: placeId,
              requestedLanguage: 'en',
            });
            
            // Fetch the required fields
            await place.fetchFields({
              fields: ['displayName', 'formattedAddress', 'location'],
            });
            
            const location = place.location;
            const displayName = place.displayName;
            const address = place.formattedAddress;
            
            console.log('[InteractiveMap] Place details fetched:', { displayName, address, location });
            
            // Get user location
            const userLat = userLocation?.latitude?.toString() || '';
            const userLng = userLocation?.longitude?.toString() || '';
            
            // Navigate to navigation page with proper parameters
            if (typeof window !== 'undefined') {
              const params = new URLSearchParams({
                destination: displayName || 'Selected Location',
                destinationAddress: address || '',
                destinationLat: location?.lat().toString() || '',
                destinationLng: location?.lng().toString() || '',
                userLat: userLat,
                userLng: userLng,
              });
              
              window.location.href = `/(app)/navigation?${params.toString()}`;
            }
          } catch (error) {
            console.error('[InteractiveMap] Error fetching place details:', error);
          }
        }}
      />
    </div>
  );
};
