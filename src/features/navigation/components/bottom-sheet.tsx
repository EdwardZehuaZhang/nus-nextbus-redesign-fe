/* eslint-disable react-compiler/react-compiler -- the touch handlers mutate drag refs owned by useSearchSheet, as they did before the split */
import type { ReactNode } from 'react';
import { Animated } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';

import { Frame } from '@/components/frame';
import { ScrollView } from '@/components/ui';

import { SEARCH_PANEL_HEIGHT } from '../constants';
import type { SearchSheet } from '../hooks/use-search-sheet';

export function BottomSheet({
  sheet,
  insets,
  children,
}: {
  sheet: SearchSheet;
  insets: EdgeInsets;
  children: ReactNode;
}) {
  const {
    searchPanelAnimation,
    keyboardHeight,
    isSearchModeActive,
    containerHeight,
    dragStartY,
    isDragging,
    dragStartTime,
    handleDragMove,
    handleDrag,
    handleDragEnd,
    handleTap,
    isPanelExpanded,
  } = sheet;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 20,
        paddingTop: 4,
        paddingBottom: Math.max(insets.bottom, 16) + keyboardHeight,
        boxShadow: searchPanelAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [
            '0 1px 3px rgba(0, 0, 0, 0.1)',
            '0 4px 12px rgba(0, 0, 0, 0.15)',
          ],
        }) as any,
        elevation: searchPanelAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [5, 10],
        }) as any,
        ...(isSearchModeActive
          ? { height: `${SEARCH_PANEL_HEIGHT}%` }
          : { maxHeight: `${containerHeight}%` }),
        zIndex: 2,
      }}
      onTouchStart={(e: any) => {
        if (isSearchModeActive) return;
        const touch = e.nativeEvent.touches?.[0];
        if (touch && dragStartY && isDragging && dragStartTime) {
          dragStartY.current = touch.pageY;
          dragStartTime.current = Date.now();
          isDragging.current = true;
        }
      }}
      onTouchMove={(e: any) => {
        if (isSearchModeActive) return;
        if (!isDragging || !isDragging.current) return;
        const touch = e.nativeEvent.touches?.[0];
        if (touch && dragStartY) {
          const dy = touch.pageY - dragStartY.current;
          handleDragMove(dy);
        }
      }}
      onTouchEnd={(e: any) => {
        if (isSearchModeActive) return;
        if (!isDragging || !isDragging.current) return;
        const touch = e.nativeEvent.changedTouches?.[0];
        if (touch && dragStartY && dragStartTime) {
          const dy = touch.pageY - dragStartY.current;
          const dt = Date.now() - dragStartTime.current;
          const vy = dy / dt;
          handleDrag({ dy, vy });
          isDragging.current = false;
        }
      }}
    >
      <Frame 
        onDrag={handleDrag}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onTap={handleTap}
      />
      <ScrollView
        scrollEnabled={isPanelExpanded}
        showsVerticalScrollIndicator={isPanelExpanded}
        style={{ marginTop: 12, paddingHorizontal: 12, marginHorizontal: -12 }}
        contentContainerStyle={{ paddingBottom: 20 }}
        keyboardShouldPersistTaps="always"
      >
        {children}
      </ScrollView>
    </Animated.View>
  );
}
