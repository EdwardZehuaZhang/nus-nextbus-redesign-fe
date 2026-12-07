import React, { useRef } from 'react';
import type { MarkerPressEvent } from 'react-native-maps';

import { NUS_LANDMARKS } from '@/components/landmark-marker-icons';
import { CANTEENS, type CanteenVenue } from '@/data/canteens';
import { NUS_PRINTERS, type Printer as PrinterLocation } from '@/data/printer-locations';
import { NUS_SPORTS_FACILITIES, type SportsFacility } from '@/data/sports-facilities';

import type { InteractiveMapProps, MapSelection } from '../types';

/**
 * Per-marker press handlers and the map-level marker press dispatcher
 */
export function useMarkerPressHandlers({
  onMarkerPress,
  emitSelection,
  allBusStops,
  handleLandmarkPress,
  handleBusStopPress,
}: {
  onMarkerPress: InteractiveMapProps['onMarkerPress'];
  emitSelection: (selection: MapSelection | null) => void;
  allBusStops: any[];
  handleLandmarkPress: (landmark: (typeof NUS_LANDMARKS)[0]) => (e: MarkerPressEvent) => void;
  handleBusStopPress: (stop: any) => (e: MarkerPressEvent) => void;
}) {
  const lastMarkerTriggerRef = useRef<{ id: string; ts: number } | null>(null);

  const handleOriginPress = (e: MarkerPressEvent) => {
    e.stopPropagation();
    onMarkerPress?.('origin');
  };

  const handleDestinationPress = (e: MarkerPressEvent) => {
    e.stopPropagation();
    onMarkerPress?.('destination');
  };

  const handleWaypointPress = (index: number) => (e: MarkerPressEvent) => {
    e.stopPropagation();
    onMarkerPress?.('waypoint', index);
  };

  const handlePrinterPress = (printer: PrinterLocation) => (e: MarkerPressEvent) => {
    e.stopPropagation();
    emitSelection({ type: 'printer', printer });
  };

  const handleSportsFacilityPress = (facility: SportsFacility) => (e: MarkerPressEvent) => {
    e.stopPropagation();
    emitSelection({ type: 'sports', facility });
  };

  const handleCanteenPress = (canteen: CanteenVenue) => (e: MarkerPressEvent) => {
    e.stopPropagation();
    emitSelection({ type: 'canteen', canteen });
  };

  const getBusStopKey = React.useCallback((stop: any) => {
    return stop.name || stop.ShortName || stop.caption;
  }, []);

  const handleMapMarkerPress = React.useCallback(
    (event: any) => {
      const markerId: string | undefined = event?.nativeEvent?.id;
      if (!markerId) {
        return;
      }

      const now = Date.now();
      const last = lastMarkerTriggerRef.current;
      if (last && last.id === markerId && now - last.ts < 350) {
        return;
      }
      lastMarkerTriggerRef.current = { id: markerId, ts: now };

      if (markerId.startsWith('landmark:')) {
        const index = Number(markerId.replace('landmark:', ''));
        const landmark = NUS_LANDMARKS[index];
        if (landmark) {
          handleLandmarkPress(landmark)(event as MarkerPressEvent);
        }
        return;
      }

      if (markerId.startsWith('printer:')) {
        const index = Number(markerId.replace('printer:', ''));
        const printer = NUS_PRINTERS[index];
        if (printer) {
          handlePrinterPress(printer)(event as MarkerPressEvent);
        }
        return;
      }

      if (markerId.startsWith('sports:')) {
        const index = Number(markerId.replace('sports:', ''));
        const facility = NUS_SPORTS_FACILITIES[index];
        if (facility) {
          handleSportsFacilityPress(facility)(event as MarkerPressEvent);
        }
        return;
      }

      if (markerId.startsWith('canteen:')) {
        const index = Number(markerId.replace('canteen:', ''));
        const canteen = CANTEENS[index];
        if (canteen) {
          handleCanteenPress(canteen)(event as MarkerPressEvent);
        }
        return;
      }

      if (markerId.startsWith('bus-stop-circle:')) {
        const stopKey = markerId.replace('bus-stop-circle:', '');
        const stop = allBusStops.find((s: any) => getBusStopKey(s) === stopKey);
        if (stop) {
          handleBusStopPress(stop)(event as MarkerPressEvent);
        }
        return;
      }

      if (markerId.startsWith('bus-stop-label:')) {
        const stopKey = markerId.replace('bus-stop-label:', '');
        const stop = allBusStops.find((s: any) => getBusStopKey(s) === stopKey);
        if (stop) {
          handleBusStopPress(stop)(event as MarkerPressEvent);
        }
        return;
      }

      if (markerId === 'origin') {
        handleOriginPress(event as MarkerPressEvent);
        return;
      }

      if (markerId === 'destination') {
        handleDestinationPress(event as MarkerPressEvent);
        return;
      }

      if (markerId.startsWith('waypoint:')) {
        const index = Number(markerId.replace('waypoint:', ''));
        handleWaypointPress(index)(event as MarkerPressEvent);
      }
    },
    [
      allBusStops,
      getBusStopKey,
      handleBusStopPress,
      handleCanteenPress,
      handleDestinationPress,
      handleLandmarkPress,
      handleOriginPress,
      handlePrinterPress,
      handleSportsFacilityPress,
      handleWaypointPress,
    ]
  );

  return {
    handleOriginPress,
    handleDestinationPress,
    handleWaypointPress,
    handlePrinterPress,
    handleSportsFacilityPress,
    handleCanteenPress,
    handleMapMarkerPress,
  };
}
