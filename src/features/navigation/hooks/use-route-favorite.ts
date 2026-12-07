import { useEffect, useState } from 'react';

import { useFavoritesContext } from '@/lib/contexts/favorites-context';

import type { SearchParam } from '../types';

export const useRouteFavorite = ({
  originName,
  to,
  currentDestination,
}: {
  originName: string;
  to: SearchParam;
  currentDestination: string;
}) => {
  // Get from and to for favorites - use custom origin if available
  const fromLocation = originName;
  const toLocation = typeof to === 'string' ? to : currentDestination;

  // Use favorites context
  const { addFavorite, removeFavorite, isFavorite, favorites } = useFavoritesContext();

  // Debug: Log context availability
  useEffect(() => {
    console.log('[Navigation] Component mounted with favorites context:', {
      hasAddFavorite: !!addFavorite,
      hasRemoveFavorite: !!removeFavorite,
      hasIsFavorite: !!isFavorite,
      favoritesCount: favorites?.length || 0,
    });
  }, []);

  // Check if this route is already favorited - use the names consistently
  const [favorited, setFavorited] = useState(() =>
    isFavorite(fromLocation, toLocation)
  );

  // Update favorited state when routes change or location changes
  useEffect(() => {
    setFavorited(isFavorite(fromLocation, toLocation));
  }, [fromLocation, toLocation, isFavorite]);

  const handleSaveFavorite = () => {
    try {
      console.log('🔘 [Navigation] handleSaveFavorite CALLED');
      console.log('💾 [Navigation] Save/Remove favorite:', { fromLocation, toLocation, favorited });
      console.log('📋 [Navigation] Context functions available:', {
        hasAddFavorite: !!addFavorite,
        hasRemoveFavorite: !!removeFavorite,
        hasIsFavorite: !!isFavorite,
        favoritesCount: favorites?.length || 0,
      });

      // Use the same names for consistency - fromLocation and toLocation
      // These are what we check against in isFavorite()

      if (!favorited) {
        // Save the favorite
        console.log('➕ [Navigation] Adding favorite...');
        addFavorite({
          from: fromLocation,
          to: toLocation,
          fromId: fromLocation,
          toId: toLocation,
        });
        setFavorited(true);
        console.log('✅ [Navigation] Favorite added successfully');
      } else {
        // Remove the favorite
        console.log('➖ [Navigation] Removing favorite...');
        const existingFavorite = favorites.find(
          (f) => f.fromId === fromLocation && f.toId === toLocation
        );
        console.log('🔍 [Navigation] Found existing favorite:', existingFavorite);
        if (existingFavorite) {
          removeFavorite(existingFavorite.id);
          setFavorited(false);
          console.log('✅ [Navigation] Favorite removed successfully');
        } else {
          console.warn('⚠️ [Navigation] No existing favorite found to remove');
        }
      }
    } catch (error) {
      console.error('❌ [Navigation] Error in handleSaveFavorite:', error);
    }
  };

  return { favorited, handleSaveFavorite };
};
