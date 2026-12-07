import React from 'react';

import { type RouteCode, useActiveBuses, usePickupPoints } from '@/api/bus';

export const useFilteredRouteData = (mapFilters: Record<string, boolean>) => {
  // Fetch bus and stop data for filtered routes
  const filteredRouteCodes = React.useMemo(() => {
    const routes: RouteCode[] = [];
    Object.keys(mapFilters).forEach((key) => {
      if (key.startsWith('bus-route-') && mapFilters[key]) {
        const routeCode = key
          .replace('bus-route-', '')
          .toUpperCase() as RouteCode;
        routes.push(routeCode);
      }
    });
    return routes;
  }, [mapFilters]);

  // Fetch active buses for all filtered routes
  const filteredBusData1 = useActiveBuses(
    filteredRouteCodes[0],
    !!filteredRouteCodes[0]
  );
  const filteredBusData2 = useActiveBuses(
    filteredRouteCodes[1],
    !!filteredRouteCodes[1]
  );
  const filteredBusData3 = useActiveBuses(
    filteredRouteCodes[2],
    !!filteredRouteCodes[2]
  );
  const filteredBusData4 = useActiveBuses(
    filteredRouteCodes[3],
    !!filteredRouteCodes[3]
  );
  const filteredBusData5 = useActiveBuses(
    filteredRouteCodes[4],
    !!filteredRouteCodes[4]
  );
  const filteredBusData6 = useActiveBuses(
    filteredRouteCodes[5],
    !!filteredRouteCodes[5]
  );
  const filteredBusData7 = useActiveBuses(
    filteredRouteCodes[6],
    !!filteredRouteCodes[6]
  );
  const filteredBusData8 = useActiveBuses(
    filteredRouteCodes[7],
    !!filteredRouteCodes[7]
  );

  // Fetch pickup points for all filtered routes
  const filteredStopData1 = usePickupPoints(filteredRouteCodes[0]);
  const filteredStopData2 = usePickupPoints(filteredRouteCodes[1]);
  const filteredStopData3 = usePickupPoints(filteredRouteCodes[2]);
  const filteredStopData4 = usePickupPoints(filteredRouteCodes[3]);
  const filteredStopData5 = usePickupPoints(filteredRouteCodes[4]);
  const filteredStopData6 = usePickupPoints(filteredRouteCodes[5]);
  const filteredStopData7 = usePickupPoints(filteredRouteCodes[6]);
  const filteredStopData8 = usePickupPoints(filteredRouteCodes[7]);

  // Combine bus and stop data into Maps
  const busDataByRoute = React.useMemo(() => {
    const map = new Map<string, any>();
    const busDataArray = [
      filteredBusData1,
      filteredBusData2,
      filteredBusData3,
      filteredBusData4,
      filteredBusData5,
      filteredBusData6,
      filteredBusData7,
      filteredBusData8,
    ];
    filteredRouteCodes.forEach((routeCode, index) => {
      const buses = busDataArray[index]?.data?.ActiveBusResult?.activebus || [];
      map.set(routeCode, buses);
    });
    return map;
  }, [
    filteredRouteCodes,
    filteredBusData1.data,
    filteredBusData2.data,
    filteredBusData3.data,
    filteredBusData4.data,
    filteredBusData5.data,
    filteredBusData6.data,
    filteredBusData7.data,
    filteredBusData8.data,
  ]);

  const stopDataByRoute = React.useMemo(() => {
    const map = new Map<string, any>();
    const stopDataArray = [
      filteredStopData1,
      filteredStopData2,
      filteredStopData3,
      filteredStopData4,
      filteredStopData5,
      filteredStopData6,
      filteredStopData7,
      filteredStopData8,
    ];
    filteredRouteCodes.forEach((routeCode, index) => {
      const stops =
        stopDataArray[index]?.data?.PickupPointResult?.pickuppoint || [];
      map.set(routeCode, stops);
    });
    return map;
  }, [
    filteredRouteCodes,
    filteredStopData1.data,
    filteredStopData2.data,
    filteredStopData3.data,
    filteredStopData4.data,
    filteredStopData5.data,
    filteredStopData6.data,
    filteredStopData7.data,
    filteredStopData8.data,
  ]);

  return { busDataByRoute, stopDataByRoute };
};
