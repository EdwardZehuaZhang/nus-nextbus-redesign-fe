import type React from 'react';

export type BusRoute = {
  route: string;
  color: string;
  isPublicBus?: boolean;
  times: {
    time: string;
    crowding: 'low' | 'medium' | 'high';
    textColor?: string;
  }[];
};

export type TabItem = {
  id: string;
  label: string;
};

export type RecentSearchItem = {
  id: string;
  title: string;
  icon: React.ComponentType<any>;
};

export type PopularSearchItem = {
  id: string;
  title: string;
  image: string | number;
  destinationLat?: string;
  destinationLng?: string;
};
