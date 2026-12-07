import {
  formatArrivalTime,
  getRouteColor,
  passengerLoadToCrowding,
} from '@/api';

import type { BusRoute } from '../types';

export const parseBusTimeForSort = (time: string): number => {
  if (time === 'Arr') {
    return 0;
  }

  const hoursMatch = time.match(/^(\d+)h(?:\s+(\d+)m)?$/);
  if (hoursMatch) {
    return Number(hoursMatch[1]) * 60 + Number(hoursMatch[2] ?? 0);
  }

  const minutes = parseInt(time, 10);
  if (Number.isNaN(minutes)) {
    return Number.POSITIVE_INFINITY;
  }

  return minutes;
};

export const buildBusRoutes = (
  shuttles: any[],
  colorMap: Record<string, string>
): BusRoute[] => {
  const routeMap = new Map<string, BusRoute>();

  shuttles.forEach((shuttle) => {
    const routeName = shuttle.name.replace(/^PUB:/, '').toUpperCase();
    const isPublicBus = shuttle.name.startsWith('PUB:');
    const routeColor = isPublicBus
      ? '#55DD33'
      : getRouteColor(shuttle.name, colorMap[shuttle.name]);

    const times = [
      {
        time: formatArrivalTime(shuttle.arrivalTime),
        crowding: passengerLoadToCrowding(shuttle.passengers),
        textColor: '#211F26',
      },
      {
        time: formatArrivalTime(shuttle.nextArrivalTime),
        crowding: passengerLoadToCrowding(shuttle.nextPassengers),
        textColor: '#737373',
      },
    ];

    const existing = routeMap.get(routeName);
    if (!existing) {
      routeMap.set(routeName, {
        route: routeName,
        color: routeColor,
        isPublicBus,
        times: [...times],
      });
      return;
    }

    existing.times.push(...times);
    if (!isPublicBus && existing.isPublicBus) {
      existing.isPublicBus = false;
      existing.color = routeColor;
    }
  });

  return Array.from(routeMap.values())
    .map((route) => {
      const sortedTimes = route.times
        .filter((timeItem) => timeItem.time !== 'N/A')
        .sort(
          (a, b) => parseBusTimeForSort(a.time) - parseBusTimeForSort(b.time)
        )
        .slice(0, 4)
        .map((timeItem, index) => ({
          ...timeItem,
          textColor: index === 0 ? '#211F26' : '#737373',
        }));

      return {
        ...route,
        times: sortedTimes,
      };
    })
    .filter((route) => route.times.length > 0);
};
