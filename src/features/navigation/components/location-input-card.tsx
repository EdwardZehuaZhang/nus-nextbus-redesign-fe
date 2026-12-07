import React from 'react';
import type { EdgeInsets } from 'react-native-safe-area-context';

import { CircleIcon } from './circle-icon';
import { DragIcon } from './drag-icon';
import { Pressable, Text, View } from '@/components/ui';
import { XIcon } from '@/components/ui/icons/x-icon';

import type { LocationItem } from '../types';
import { DotDivider, MapPin, NavigationArrow, PlusCircle } from './icons';

export function LocationInputCard({
  insets,
  locations,
  editingLocationId,
  searchText,
  startEditingLocation,
  showControls,
  handleRemoveLocation,
  handleMoveUp,
  handleMoveDown,
  canAddStop,
  handleAddStop,
}: {
  insets: EdgeInsets;
  locations: LocationItem[];
  editingLocationId: string | null;
  searchText: string;
  startEditingLocation: (location: LocationItem) => void;
  showControls: boolean;
  handleRemoveLocation: (id: string) => void;
  handleMoveUp: (index: number) => void;
  handleMoveDown: (index: number) => void;
  canAddStop: boolean;
  handleAddStop: () => void;
}) {
  return (
    <View
      style={{
        marginHorizontal: 10,
        marginTop: insets.top + 8,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        padding: 12,
        paddingHorizontal: 20,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        elevation: 2,
        position: 'relative',
        zIndex: 2,
      }}
    >
      {/* Render All Locations */}
      {locations.map((location, index) => {
        const isOrigin = location.type === 'origin';
        const isDestination = location.type === 'destination';
        const isStop = location.type === 'stop';
        const isLast = index === locations.length - 1;
        const isEditing = editingLocationId === location.id;
        const editingPlaceholder = location.type === 'origin'
          ? 'Search for starting location...'
          : location.type === 'destination'
            ? 'Search for destination...'
            : 'Search for stop location...';
        const displayText = isEditing ? searchText : location.text;
        const textToShow = displayText || (isEditing ? editingPlaceholder : 'Search for location...');

        // Determine icon
        let LocationIcon = null;
        if (isOrigin) {
          LocationIcon = <NavigationArrow />;
        } else if (isDestination) {
          LocationIcon = <MapPin />;
        } else {
          LocationIcon = <CircleIcon />;
        }

        return (
          <React.Fragment key={location.id}>
            <Pressable
              onPress={() => {
                startEditingLocation(location);
              }}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  flex: 1,
                }}
              >
                {LocationIcon}
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '500',
                    color: displayText ? '#211F26' : '#737373',
                    lineHeight: 20,
                    includeFontPadding: false as any,
                    transform: [{ translateY: 0 }],
                    backgroundColor: isEditing ? '#E0E7FF' : 'transparent',
                    paddingHorizontal: isEditing ? 4 : 0,
                    borderRadius: isEditing ? 0 : 0,
                  }}
                >
                  {textToShow}
                </Text>
              </View>

              {/* Show controls when there are 3+ locations */}
              {showControls && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {/* X button - show for ALL locations */}
                  <Pressable
                    onPress={() => handleRemoveLocation(location.id)}
                  >
                    <XIcon width={20} height={20} fill="#737373" />
                  </Pressable>

                  {/* Drag icon - show for ALL locations */}
                  <Pressable
                    onPress={() => {
                      // Tap to swap with above item
                      handleMoveUp(index);
                    }}
                    onLongPress={() => {
                      // Long press moves down
                      handleMoveDown(index);
                    }}
                  >
                    <DragIcon />
                  </Pressable>
                </View>
              )}
            </Pressable>

            {/* Divider - show for all except last location */}
            {!isLast && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 20,
                  paddingLeft: 9,
                  height: 10,
                  justifyContent: 'center',
                  marginVertical: 4,
                }}
              >
                <DotDivider />
                <View
                  style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }}
                />
              </View>
            )}
          </React.Fragment>
        );
      })}

      {canAddStop && (
        <>
          {/* Divider before Add Stop button */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 20,
              paddingLeft: 9,
              height: 10,
              justifyContent: 'center',
              marginVertical: 4,
            }}
          >
            <DotDivider />
            <View style={{ height: 1, flex: 1, backgroundColor: '#E4E7E7' }} />
          </View>

          {/* Add Stop */}
          <Pressable
            onPress={handleAddStop}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
          >
            <PlusCircle />
            <Text style={{ fontSize: 16, fontWeight: '500', color: '#274F9C' }}>
              Add Stop
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
