import React from 'react';
import { Linking } from 'react-native';

import { Pressable, Text, View } from '@/components/ui';

export const InfoDialog = ({ onClose }: { onClose: () => void }) => {
  const githubUrl = 'https://github.com/EdwardZehuaZhang';

  const openExternal = (url: string) => {
    // Prefer capability check for mailto and custom schemes
    Linking.canOpenURL(url)
      .then((canOpen) => {
        if (canOpen) return Linking.openURL(url);
        throw new Error('Cannot open URL');
      })
      .catch(() => {
        // Silent catch to avoid crashing if no handler is available
      });
  };

  const openPrivacy = () => {
    openExternal('https://www.nusmaps.com/app/privacy-policy');
  };

  const openTerms = () => {
    openExternal('https://www.nusmaps.com/app/terms-of-service');
  };

  const openSupport = () => {
    openExternal('https://www.nusmaps.com/support');
  };

  return (
    <View
      style={{
        position: 'absolute' as any,
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 20000,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Pressable
        onPress={() => onClose()}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.35)',
        }}
      />
      <View
        style={{
          width: 320,
          borderRadius: 16,
          backgroundColor: '#FFFFFF',
          padding: 20,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '500', color: '#111827' }}>
            Info
          </Text>
          <Pressable
            onPress={() => onClose()}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={{ padding: 6 }}
          >
            <Text style={{ fontSize: 16, color: '#6B7280' }}>✕</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => {
            onClose();
            openPrivacy();
          }}
          style={{
            marginTop: 16,
            paddingVertical: 6,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '500', color: '#274F9C' }}>
            Privacy Policy
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            onClose();
            openTerms();
          }}
          style={{
            marginTop: 8,
            paddingVertical: 6,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '500', color: '#274F9C' }}>
            Terms of Service
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            onClose();
            openSupport();
          }}
          style={{
            marginTop: 8,
            paddingVertical: 6,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '500', color: '#274F9C' }}>
            Contact Support
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            onClose();
            openExternal(githubUrl);
          }}
          style={{
            marginTop: 8,
            paddingVertical: 6,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '500', color: '#274F9C' }}>
            Developer GitHub
          </Text>
        </Pressable>
      </View>
    </View>
  );
};
