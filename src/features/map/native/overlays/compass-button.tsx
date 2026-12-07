import { Compass } from 'phosphor-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export function CompassButton({
  mapHeading,
  resetMapHeading,
}: {
  mapHeading: number;
  resetMapHeading: () => void;
}) {
  return (
    <Pressable
      style={styles.compassButton}
      onPress={resetMapHeading}
      hitSlop={10}
    >
      <View
        style={{
          transform: [{ rotate: `${mapHeading}deg` }],
        }}
      >
        <Compass size={18} color="#111827" weight="bold" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  compassButton: {
    position: 'absolute',
    top: 116,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
