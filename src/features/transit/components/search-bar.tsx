import React from 'react';
import { TextInput } from 'react-native';

import { View } from '@/components/ui';
import { Search as SearchIcon } from '@/components/ui/icons';

export const SearchBar = ({
  onSearchPress,
  disabled,
}: {
  onSearchPress?: () => void;
  disabled?: boolean;
}) => {
  const [searchText, setSearchText] = React.useState('');
  const textInputRef = React.useRef<any>(null);

  const handleTouchStart = () => {
    if (disabled) {
      console.log('[TRANSIT SEARCH] ⛔️ Touch ignored (exiting)');
      return;
    }
    if (onSearchPress) {
      console.log('[TRANSIT SEARCH] 👆 Touch -> enter search');
      onSearchPress();
    }
  };

  return (
    <View className="mb-4">
      <View
        className="flex-row items-center gap-2 rounded-md border border-neutral-200 bg-white px-3 shadow-sm"
        style={{ height: 40 }}
      >
        <SearchIcon />
        <TextInput
          ref={textInputRef}
          placeholder="Search for location..."
          placeholderTextColor="#737373"
          value={searchText}
          onChangeText={setSearchText}
          onTouchStart={handleTouchStart}
          editable={!disabled}
          keyboardType="default"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          blurOnSubmit={false}
          style={
            {
              flex: 1,
              fontSize: 16,
              fontWeight: '500',
              color: '#09090B',
              height: 40,
              paddingVertical: 0,
              paddingHorizontal: 0,
              margin: 0,
              textAlignVertical: 'center', // Android centering
              includeFontPadding: false as any, // Android typography padding
              lineHeight: 20, // match text-base (~16) with comfortable line height
              transform: [{ translateY: -0 }], // slight upward nudge for proper alignment
              outlineWidth: 0,
              // @ts-ignore - Web-specific properties to remove Safari focus outline
              outlineStyle: 'none',
              outline: 'none',
              WebkitTapHighlightColor: 'transparent',
            } as any
          }
        />
      </View>
    </View>
  );
};
