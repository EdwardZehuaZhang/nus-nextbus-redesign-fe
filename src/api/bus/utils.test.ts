import { parseBusTimeForSort } from '@/features/transit/utils/bus-routes';

import { formatArrivalTime } from './utils';

describe('formatArrivalTime', () => {
  it('formats short waits in minutes', () => {
    expect(formatArrivalTime(0)).toBe('Arr');
    expect(formatArrivalTime('1')).toBe('1 m');
    expect(formatArrivalTime(45)).toBe('45 m');
  });

  it('formats waits of an hour or more as hours and minutes', () => {
    expect(formatArrivalTime(60)).toBe('1h');
    expect(formatArrivalTime('372')).toBe('6h 12m');
  });

  it('returns N/A when there is no estimate', () => {
    expect(formatArrivalTime('-')).toBe('N/A');
  });
});

describe('parseBusTimeForSort', () => {
  it('sorts hour values after minute values', () => {
    const times = ['6h 12m', '45 m', 'Arr', '1h'];
    const sorted = [...times].sort(
      (a, b) => parseBusTimeForSort(a) - parseBusTimeForSort(b)
    );
    expect(sorted).toEqual(['Arr', '45 m', '1h', '6h 12m']);
  });
});
