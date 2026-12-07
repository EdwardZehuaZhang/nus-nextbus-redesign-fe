import React from 'react';

import { Pressable, Text, View } from '@/components/ui';

import type { TabItem } from '../types';

export const TabBar = ({
  tabs,
  activeTab,
  onTabChange,
}: {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}) => {
  return (
    <View className="flex-row">
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id;
        return (
          <View
            key={tab.id}
            className="flex-row"
            style={
              isActive
                ? { flexShrink: 0 }
                : { flexShrink: 1, maxWidth: '100%', minWidth: 0 }
            }
          >
            <Pressable
              className={`border-neutral-200 px-4 py-2 ${
                isActive
                  ? 'rounded-t-md border-x border-b-0 border-t bg-white'
                  : 'rounded-tr-md border-y border-r bg-white opacity-60'
              } ${index === 0 ? 'border-l' : ''}`}
              onPress={() => onTabChange(tab.id)}
              style={!isActive ? { maxWidth: '100%' } : undefined}
            >
              <Text
                className={`text-base ${
                  isActive
                    ? 'font-medium text-neutral-900'
                    : 'font-normal text-neutral-500'
                }`}
                numberOfLines={1}
                ellipsizeMode="tail"
                style={!isActive ? { maxWidth: '100%' } : undefined}
              >
                {tab.label}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
};
