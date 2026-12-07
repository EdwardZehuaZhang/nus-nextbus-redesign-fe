import React, { useEffect } from 'react';

import { createBlueAreaOverlay, createCDEAreaOverlay, createCOMBIZAreaOverlay, createDarkBlueAreaOverlay, createDarkOrangeAreaOverlay, createFASSAreaOverlay, createLAWAreaOverlay, createOrangeAreaOverlay, createYellowAreaOverlay } from '@/features/map/web/overlays/academic-overlays';
import { createAreaLabel } from '@/features/map/web/overlays/area-label';
import { createCampusBorderPolyline } from '@/features/map/web/overlays/campus-overlays';
import { createCAPTOverlay, createEusoffHallOverlay, createHelixHouseOverlay, createKentRidgeHallOverlay, createKingEdwardVIIHallOverlay, createLightHouseOverlay, createPGPROverlay, createPioneerHouseOverlay, createRafflesHallOverlay, createRC4Overlay, createRVRCOverlay, createShearesHallOverlay, createTemasekHallOverlay, createTembusuCollegeOverlay, createValourHouseOverlay } from '@/features/map/web/overlays/residence-overlays';
import { type CampusOverlayRefs } from '@/features/map/web/overlays/use-campus-overlay-refs';

export const useCampusOverlaysInit = (
  mapRef: React.MutableRefObject<google.maps.Map | null>,
  isMapLoaded: boolean,
  showResidences: boolean,
  refs: CampusOverlayRefs
) => {
  const {
    campusBorderRef,
    campusOverlayRef,
    orangeAreaRef,
    blueAreaRef,
    darkBlueAreaRef,
    yellowAreaRef,
    darkOrangeAreaRef,
    cdeAreaRef,
    fassAreaRef,
    combizAreaRef,
    lawAreaRef,
    greenAreaRef,
    yellowOverlayRef,
    blueOverlayRef,
    redOverlayRef,
    red2OverlayRef,
    blue2OverlayRef,
    green2OverlayRef,
    yellow3OverlayRef,
    blue3OverlayRef,
    red3OverlayRef,
    captOverlayRef,
    rc4OverlayRef,
    rvrcOverlayRef,
    tembusuOverlayRef,
    valourOverlayRef,
    orangeLabelRef,
    blueLabelRef,
    darkBlueLabelRef,
    yellowLabelRef,
    darkOrangeLabelRef,
    cdeLabelRef,
    fassLabelRef,
    combizLabelRef,
    lawLabelRef,
    greenLabelRef,
    yellowOverlayLabelRef,
    blueOverlayLabelRef,
    redOverlayLabelRef,
    red2OverlayLabelRef,
    blue2OverlayLabelRef,
    green2OverlayLabelRef,
    yellow3OverlayLabelRef,
    blue3OverlayLabelRef,
    red3OverlayLabelRef,
    captLabelRef,
    rc4LabelRef,
    rvrcLabelRef,
    tembusuLabelRef,
    valourLabelRef,
  } = refs;

  useEffect(() => {
    const map = mapRef.current;

    if (
      !map ||
      !isMapLoaded ||
      typeof window === 'undefined' ||
      !window.google
    ) {
      return;
    }

    // Create campus border if it doesn't exist
    if (!campusBorderRef.current) {
      const timer = setTimeout(() => {
        if (map) {
          const { border } = createCampusBorderPolyline(map);
          // eslint-disable-next-line react-compiler/react-compiler -- refs are passed in from useNUSCampusHighlight
          campusBorderRef.current = border;
          campusOverlayRef.current = null;

          // Create orange area overlay
          orangeAreaRef.current = createOrangeAreaOverlay(map);
          orangeAreaRef.current.setMap(null); // Hide by default
          // Create orange area label "SPORTS"
          orangeLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2990960534214193, lng: 103.77794624049213 },
            'SPORT',
            '#FF0000'
          );
          orangeLabelRef.current?.setMap(null); // Hide by default

          // Create blue area overlay
          blueAreaRef.current = createBlueAreaOverlay(map);
          blueAreaRef.current.setMap(null); // Hide by default
          // Create blue area label "UTOWN"
          blueLabelRef.current = createAreaLabel(
            map,
            { lat: 1.305695124008919, lng: 103.77290615963199 },
            'UTR',
            '#1E90FF'
          );
          blueLabelRef.current?.setMap(null); // Hide by default

          // Create dark blue area overlay
          darkBlueAreaRef.current = createDarkBlueAreaOverlay(map);
          darkBlueAreaRef.current.setMap(null); // Hide by default
          // Create dark blue area label "MED/SCI"
          darkBlueLabelRef.current = createAreaLabel(
            map,
            { lat: 1.295951770530073, lng: 103.78078478404082 },
            'MED/SCI',
            '#00008B'
          );
          darkBlueLabelRef.current?.setMap(null); // Hide by default

          // Create yellow area overlay
          yellowAreaRef.current = createYellowAreaOverlay(map);
          yellowAreaRef.current.setMap(null); // Hide by default
          // Create yellow area label "KENT RIDGE"
          yellowLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2937457075873078, lng: 103.78336899527181 },
            'KR MRT',
            '#FA9E0D'
          );
          yellowLabelRef.current?.setMap(null); // Hide by default

          // Create dark orange area overlay
          darkOrangeAreaRef.current = createDarkOrangeAreaOverlay(map);
          darkOrangeAreaRef.current.setMap(null); // Hide by default
          // Create dark orange area label "YST"
          darkOrangeLabelRef.current = createAreaLabel(
            map,
            { lat: 1.3018492354213917, lng: 103.77272979247682 },
            'YST',
            '#800080'
          );
          darkOrangeLabelRef.current?.setMap(null); // Hide by default

          // Create CDE area overlay
          cdeAreaRef.current = createCDEAreaOverlay(map);
          cdeAreaRef.current.setMap(null); // Hide by default
          // Create CDE area label "CDE"
          cdeLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2990029724316363, lng: 103.77161389712826 },
            'CDE',
            '#D7AE63'
          );
          cdeLabelRef.current?.setMap(null); // Hide by default

          // Create FASS area overlay
          fassAreaRef.current = createFASSAreaOverlay(map);
          fassAreaRef.current.setMap(null); // Hide by default
          // Create FASS area label "FASS"
          fassLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2949347901037016, lng: 103.77176426036192 },
            'FASS',
            '#006400'
          );
          fassLabelRef.current?.setMap(null); // Hide by default

          // Create COM/BIZ area overlay
          combizAreaRef.current = createCOMBIZAreaOverlay(map);
          combizAreaRef.current.setMap(null); // Hide by default
          // Create COM/BIZ area label "COM/BIZ"
          combizLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2941306571549018, lng: 103.77457744749852 },
            'COM/BIZ',
            '#8B0000'
          );
          combizLabelRef.current?.setMap(null); // Hide by default

          // Create LAW area overlay
          lawAreaRef.current = createLAWAreaOverlay(map);
          lawAreaRef.current.setMap(null); // Hide by default
          // Create LAW area label "LAW"
          lawLabelRef.current = createAreaLabel(
            map,
            { lat: 1.3188644513003345, lng: 103.81741654343233 },
            'LAW',
            '#000000'
          );
          lawLabelRef.current?.setMap(null); // Hide by default

          // Create PGPR overlay
          greenAreaRef.current = createPGPROverlay(map);
          greenAreaRef.current.setMap(showResidences ? map : null);
          // Create PGPR label
          greenLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2908564398572488, lng: 103.78115242371081 },
            'PGPR',
            '#136207'
          );
          greenLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Light House overlay
          yellowOverlayRef.current = createLightHouseOverlay(map);
          yellowOverlayRef.current.setMap(showResidences ? map : null);
          // Create Light House label
          yellowOverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2903737647145226, lng: 103.78176933178423 },
            'Light\nHouse',
            '#DDB42A'
          );
          yellowOverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Pioneer House overlay
          blueOverlayRef.current = createPioneerHouseOverlay(map);
          blueOverlayRef.current.setMap(showResidences ? map : null);
          // Create Pioneer House label
          blueOverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2905329951204991, lng: 103.78035117482061 },
            'Pioneer\nHouse',
            '#2F3487'
          );
          blueOverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Helix House overlay
          redOverlayRef.current = createHelixHouseOverlay(map);
          redOverlayRef.current.setMap(showResidences ? map : null);
          // Create Helix House label
          redOverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2912349696754788, lng: 103.77971375085811 },
            'Helix\nHouse',
            '#A51C38'
          );
          redOverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create King Edward VII Hall overlay
          red2OverlayRef.current = createKingEdwardVIIHallOverlay(map);
          red2OverlayRef.current.setMap(showResidences ? map : null);
          // Create King Edward VII Hall label
          red2OverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2923996774032545, lng: 103.78080979615915 },
            'King\nEdward VII\nHall',
            '#8B0000'
          );
          red2OverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Sheares Hall overlay
          blue2OverlayRef.current = createShearesHallOverlay(map);
          blue2OverlayRef.current.setMap(showResidences ? map : null);
          // Create Sheares Hall label
          blue2OverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2912160923055316, lng: 103.77564572758939 },
            'Sheares\nHall',
            '#CC5500'
          );
          blue2OverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Kent Ridge Hall overlay
          green2OverlayRef.current = createKentRidgeHallOverlay(map);
          green2OverlayRef.current.setMap(showResidences ? map : null);
          // Create Kent Ridge Hall label
          green2OverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2916305737435196, lng: 103.77455217105798 },
            'Kent Ridge\nHall',
            '#1E3A8A'
          );
          green2OverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Temasek Hall overlay
          yellow3OverlayRef.current = createTemasekHallOverlay(map);
          yellow3OverlayRef.current.setMap(showResidences ? map : null);
          // Create Temasek Hall label
          yellow3OverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2927025650139552, lng: 103.7712758453672 },
            'Temasek\nHall',
            '#4A5568'
          );
          yellow3OverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Eusoff Hall overlay
          blue3OverlayRef.current = createEusoffHallOverlay(map);
          blue3OverlayRef.current.setMap(showResidences ? map : null);
          // Create Eusoff Hall label
          blue3OverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2934533922859488, lng: 103.77004202922035 },
            'Eusoff\nHall',
            '#B8860B'
          );
          blue3OverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Raffles Hall overlay
          red3OverlayRef.current = createRafflesHallOverlay(map);
          red3OverlayRef.current.setMap(showResidences ? map : null);
          // Create Raffles Hall label
          red3OverlayLabelRef.current = createAreaLabel(
            map,
            { lat: 1.3001223325818445, lng: 103.77323746139996 },
            'Raffles\nHall',
            '#2D5016'
          );
          red3OverlayLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create CAPT overlay
          captOverlayRef.current = createCAPTOverlay(map);
          captOverlayRef.current.setMap(showResidences ? map : null);
          // Create CAPT label
          captLabelRef.current = createAreaLabel(
            map,
            { lat: 1.3077614832236284, lng: 103.77323095140937 },
            'CAPT',
            '#7B123A'
          );
          captLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create RC4 overlay
          rc4OverlayRef.current = createRC4Overlay(map);
          rc4OverlayRef.current.setMap(showResidences ? map : null);
          // Create RC4 label
          rc4LabelRef.current = createAreaLabel(
            map,
            { lat: 1.3082848566232612, lng: 103.773192677322 },
            'RC4',
            '#219181'
          );
          rc4LabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create RVRC overlay
          rvrcOverlayRef.current = createRVRCOverlay(map);
          rvrcOverlayRef.current.setMap(showResidences ? map : null);
          // Create RVRC label
          rvrcLabelRef.current = createAreaLabel(
            map,
            { lat: 1.2981, lng: 103.77615 },
            'RVRC',
            '#48256A'
          );
          rvrcLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Tembusu College overlay
          tembusuOverlayRef.current = createTembusuCollegeOverlay(map);
          tembusuOverlayRef.current.setMap(showResidences ? map : null);
          // Create Tembusu College label
          tembusuLabelRef.current = createAreaLabel(
            map,
            { lat: 1.3059935426292466, lng: 103.77373965317965 },
            'Tembusu',
            '#02522F'
          );
          tembusuLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom

          // Create Valour House overlay
          valourOverlayRef.current = createValourHouseOverlay(map);
          valourOverlayRef.current.setMap(showResidences ? map : null);
          // Create Valour House label
          valourLabelRef.current = createAreaLabel(
            map,
            { lat: 1.300447491985533, lng: 103.7750264300059 },
            'Valour\nHouse',
            '#340860'
          );
          valourLabelRef.current?.setMap(null); // Hidden by default, controlled by zoom
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [mapRef, isMapLoaded, showResidences]);
};
