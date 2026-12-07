import { router } from 'expo-router';
import React from 'react';
import { Keyboard, TextInput } from 'react-native';

import { Pressable, Text, View } from '@/components/ui';
import { BriefcaseIcon, HouseIcon, Train } from '@/components/ui/icons';
import { type LocationCoords } from '@/lib/hooks/use-location';
import { type FavoriteRoute } from '@/lib/storage/favorites';

export const FavoriteButton = ({
  item,
  userLocation,
  onUpdate,
}: {
  item: FavoriteRoute;
  userLocation: LocationCoords | null;
  onUpdate: (id: string, from: string, to: string) => void;
}) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editText, setEditText] = React.useState(
    item.to ? `${item.from} - ${item.to}` : item.from
  );
  const inputRef = React.useRef<TextInput>(null);
  const hasSelectedText = React.useRef(false);

  // Update editText when item changes
  React.useEffect(() => {
    setEditText(item.to ? `${item.from} - ${item.to}` : item.from);
  }, [item.from, item.to]);

  const renderIcons = () => {
    if (item.icon === 'home-work') {
      return (
        <View className="flex-row items-center gap-2.5 rounded-full bg-neutral-100 p-2">
          <HouseIcon width={20} height={20} fill="#274F9C" />
          <BriefcaseIcon width={20} height={20} fill="#274F9C" />
        </View>
      );
    } else if (item.icon === 'home') {
      return (
        <View className="flex items-center justify-center rounded-full bg-neutral-100 p-2">
          <HouseIcon width={20} height={20} fill="#274F9C" />
        </View>
      );
    } else if (item.icon === 'work') {
      return (
        <View className="flex items-center justify-center rounded-full bg-neutral-100 p-2">
          <BriefcaseIcon width={20} height={20} fill="#274F9C" />
        </View>
      );
    } else {
      // Default icon when no icon is set
      return (
        <View className="flex items-center justify-center rounded-full bg-neutral-100 p-2">
          <Train width={20} height={20} fill="#274F9C" />
        </View>
      );
    }
  };

  const handlePress = () => {
    Keyboard.dismiss();
    // Don't navigate if we're editing
    if (isEditing) {
      inputRef.current?.blur();
      handleSaveEdit();
      return;
    }
    // Navigate to navigation page with the route and user location
    router.push({
      pathname: '/(app)/navigation',
      params: {
        customOrigin: item.fromId,
        destination: item.toId,
        userLat: userLocation?.latitude?.toString(),
        userLng: userLocation?.longitude?.toString(),
      },
    });
  };

  const handleTextPress = (e: any) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  // Select all text when entering edit mode (only once)
  React.useEffect(() => {
    if (isEditing && inputRef.current && !hasSelectedText.current) {
      hasSelectedText.current = true;
      // Small delay to ensure the input is focused first
      setTimeout(() => {
        const currentText = editText;
        inputRef.current?.setNativeProps?.({
          selection: { start: 0, end: currentText.length },
        });
        // For web, use the DOM API
        if (typeof window !== 'undefined') {
          const input = inputRef.current as any;
          if (input?.select) {
            input.select();
          }
        }
      }, 100);
    }
    // Reset the flag when exiting edit mode
    if (!isEditing) {
      hasSelectedText.current = false;
    }
  }, [isEditing]);

  const handleSaveEdit = () => {
    if (!isEditing) {
      return;
    }

    if (!editText.trim()) {
      // If empty, just cancel edit
      setIsEditing(false);
      setEditText(item.to ? `${item.from} - ${item.to}` : item.from);
      return;
    }

    // Save the entire text as the label - split by dash if present, otherwise use as single label
    const trimmedText = editText.trim();
    const dashIndex = trimmedText.indexOf('-');

    if (dashIndex > 0) {
      // Has a dash separator - split into from and to
      const from = trimmedText.substring(0, dashIndex).trim();
      const to = trimmedText.substring(dashIndex + 1).trim();
      onUpdate(item.id, from, to || item.to);
    } else {
      // No dash - use entire text as "from" and empty string as "to"
      onUpdate(item.id, trimmedText, '');
    }

    setIsEditing(false);
  };

  return (
    <Pressable
      className="min-w-[64px] max-w-[140px] flex-col items-center justify-center gap-0.5 rounded-md border border-neutral-200 bg-white px-3 py-2 shadow-sm"
      onPress={handlePress}
    >
      {renderIcons()}
      {isEditing ? (
        <View className="w-full" style={{ height: 36 }}>
          <TextInput
            ref={inputRef}
            value={editText}
            onChangeText={setEditText}
            onBlur={handleSaveEdit}
            onSubmitEditing={handleSaveEdit}
            blurOnSubmit
            autoFocus
            multiline
            numberOfLines={2}
            style={{
              color: '#274F9C',
              fontSize: 14,
              fontWeight: '500',
              textAlign: 'center',
              lineHeight: 18,
              height: 36,
              width: '100%',
              paddingVertical: 0,
              paddingHorizontal: 0,
              fontFamily: 'Inter',
              outline: 'none',
            }}
            className="w-full text-center"
          />
        </View>
      ) : (
        <View style={{ height: 36, width: '100%' }}>
          <Pressable onPress={handleTextPress}>
            <Text
              className="text-center text-sm font-medium"
              style={{ color: '#274F9C', lineHeight: 18 }}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {item.to ? `${item.from} - ${item.to}` : item.from}
            </Text>
          </Pressable>
        </View>
      )}
    </Pressable>
  );
};
