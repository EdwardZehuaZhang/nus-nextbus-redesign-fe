import React from 'react';
import { Marker, type MarkerPressEvent } from 'react-native-maps';

import { CANTEENS, type CanteenVenue } from '@/data/canteens';
import { NUS_PRINTERS, type Printer as PrinterLocation } from '@/data/printer-locations';
import { NUS_SPORTS_FACILITIES, type SportsFacility } from '@/data/sports-facilities';

import { getCircularMarkerScale } from '../utils/scale';
import { CircularMarker } from './circular-marker';

type ZoomProps = {
  effectiveZoomLevel: number;
  currentZoom: number;
};

/**
 * Printer Markers - Pre-rendered, visibility controlled by opacity
 */
export function PrinterMarkers({
  effectiveZoomLevel,
  currentZoom,
  selectedPrinterId,
  shouldShowPrinters,
  handlePrinterPress,
}: ZoomProps & {
  selectedPrinterId: string | null;
  shouldShowPrinters: boolean;
  handlePrinterPress: (printer: PrinterLocation) => (e: MarkerPressEvent) => void;
}) {
  return (
    <>
      {/* Printer Markers - Pre-rendered, visibility controlled by opacity */}
      {NUS_PRINTERS.map((printer, index) => {
        const scale = getCircularMarkerScale(effectiveZoomLevel > 0 ? effectiveZoomLevel : currentZoom);
        const isDimmed =
          selectedPrinterId !== null && selectedPrinterId !== printer.id;
        const isPrinterClickable = shouldShowPrinters;

        return (
          <Marker
            key={`printer-${index}`}
            identifier={`printer:${index}`}
            coordinate={{
              latitude: printer.coordinates.lat,
              longitude: printer.coordinates.lng,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={true}
            opacity={shouldShowPrinters ? 1 : 0}
            onPress={isPrinterClickable ? handlePrinterPress(printer) : undefined}
            onSelect={
              isPrinterClickable
                ? (e) => handlePrinterPress(printer)(e as MarkerPressEvent)
                : undefined
            }
            zIndex={20}
          >
            <CircularMarker type="printer" scale={scale} isDimmed={isDimmed} />
          </Marker>
        );
      })}
    </>
  );
}

/**
 * Sports Facility Markers - Pre-rendered, visibility controlled by opacity
 */
export function SportsFacilityMarkers({
  effectiveZoomLevel,
  currentZoom,
  selectedSportsFacilityId,
  shouldShowSports,
  handleSportsFacilityPress,
}: ZoomProps & {
  selectedSportsFacilityId: string | null;
  shouldShowSports: boolean;
  handleSportsFacilityPress: (facility: SportsFacility) => (e: MarkerPressEvent) => void;
}) {
  return (
    <>
      {/* Sports Facility Markers - Pre-rendered, visibility controlled by opacity */}
      {NUS_SPORTS_FACILITIES.map((facility, index) => {
        const scale = getCircularMarkerScale(effectiveZoomLevel > 0 ? effectiveZoomLevel : currentZoom);
        const isDimmed =
          selectedSportsFacilityId !== null &&
          selectedSportsFacilityId !== facility.id;
        const isSportsClickable = shouldShowSports;

        return (
          <Marker
            key={`sports-${index}`}
            identifier={`sports:${index}`}
            coordinate={{
              latitude: facility.coordinates.lat,
              longitude: facility.coordinates.lng,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={true}
            opacity={shouldShowSports ? 1 : 0}
            onPress={isSportsClickable ? handleSportsFacilityPress(facility) : undefined}
            onSelect={
              isSportsClickable
                ? (e) => handleSportsFacilityPress(facility)(e as MarkerPressEvent)
                : undefined
            }
            zIndex={20}
          >
            <CircularMarker type={facility.type} scale={scale} isDimmed={isDimmed} />
          </Marker>
        );
      })}
    </>
  );
}

/**
 * Canteen Markers - Pre-rendered, visibility controlled by opacity
 */
export function CanteenMarkers({
  effectiveZoomLevel,
  currentZoom,
  selectedCanteenId,
  shouldShowCanteens,
  handleCanteenPress,
}: ZoomProps & {
  selectedCanteenId: string | null;
  shouldShowCanteens: boolean;
  handleCanteenPress: (canteen: CanteenVenue) => (e: MarkerPressEvent) => void;
}) {
  return (
    <>
      {/* Canteen Markers - Pre-rendered, visibility controlled by opacity */}
      {CANTEENS.map((canteen, index) => {
        const scale = getCircularMarkerScale(effectiveZoomLevel > 0 ? effectiveZoomLevel : currentZoom);
        const isDimmed =
          selectedCanteenId !== null && selectedCanteenId !== canteen.id;
        const isCanteenClickable = shouldShowCanteens;

        return (
          <Marker
            key={`canteen-${index}`}
            identifier={`canteen:${index}`}
            coordinate={{
              latitude: canteen.coords.lat,
              longitude: canteen.coords.lng,
            }}
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={true}
            opacity={shouldShowCanteens ? 1 : 0}
            onPress={isCanteenClickable ? handleCanteenPress(canteen) : undefined}
            onSelect={
              isCanteenClickable
                ? (e) => handleCanteenPress(canteen)(e as MarkerPressEvent)
                : undefined
            }
            zIndex={20}
          >
            <CircularMarker type="canteen" scale={scale} isDimmed={isDimmed} />
          </Marker>
        );
      })}
    </>
  );
}
