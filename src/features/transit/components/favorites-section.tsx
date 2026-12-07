import React from 'react';

import { Pressable, ScrollView, Text, View } from '@/components/ui';
import { PlusIcon } from '@/components/ui/icons';
import { useFavoritesContext } from '@/lib/contexts/favorites-context';
import { useLocation } from '@/lib/hooks/use-location';

import { FavoriteButton } from './favorite-button';

export const AddButton = ({ onSearchPress }: { onSearchPress: () => void }) => {
  return (
    <Pressable
      className="size-12 items-center justify-center self-center"
      onPress={onSearchPress}
    >
      <PlusIcon width={20} height={20} fill="#274F9C" />
    </Pressable>
  );
};

export const FavoritesSection = ({
  onSearchPress,
}: {
  onSearchPress: () => void;
}) => {
  // Get favorites from context - updates automatically when favorites change
  const { favorites, updateFavoriteLabel } = useFavoritesContext();

  // Get user's current location to pass to navigation
  const { coords: userLocation } = useLocation();

  return (
    <View>
      <Text
        className="mb-2 text-sm font-medium text-neutral-500"
        style={{ fontFamily: 'Inter' }}
      >
        Favourites
      </Text>
      {favorites.length === 0 ? (
        <View className="rounded-2xl p-4">
          <Text className="text-center text-sm text-neutral-400">
            No favourites added yet
          </Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          contentContainerStyle={{ gap: 8 }}
        >
          {favorites.map((item) => (
            <FavoriteButton
              key={item.id}
              item={item}
              userLocation={userLocation}
              onUpdate={updateFavoriteLabel}
            />
          ))}
          <AddButton onSearchPress={onSearchPress} />
        </ScrollView>
      )}
    </View>
  );
};
