import { useRef } from 'react';

export const useCampusOverlayRefs = () => {
  const campusBorderRef = useRef<google.maps.Polyline | null>(null);
  const campusOverlayRef = useRef<google.maps.Polygon | null>(null);
  const d1RouteRef = useRef<google.maps.Polyline | null>(null);
  const orangeAreaRef = useRef<google.maps.Polygon | null>(null);
  const blueAreaRef = useRef<google.maps.Polygon | null>(null);
  const darkBlueAreaRef = useRef<google.maps.Polygon | null>(null);
  const yellowAreaRef = useRef<google.maps.Polygon | null>(null);
  const darkOrangeAreaRef = useRef<google.maps.Polygon | null>(null);
  const cdeAreaRef = useRef<google.maps.Polygon | null>(null);
  const fassAreaRef = useRef<google.maps.Polygon | null>(null);
  const combizAreaRef = useRef<google.maps.Polygon | null>(null);
  const lawAreaRef = useRef<google.maps.Polygon | null>(null);
  const greenAreaRef = useRef<google.maps.Polygon | null>(null);
  const yellowOverlayRef = useRef<google.maps.Polygon | null>(null);
  const blueOverlayRef = useRef<google.maps.Polygon | null>(null);
  const redOverlayRef = useRef<google.maps.Polygon | null>(null);
  const red2OverlayRef = useRef<google.maps.Polygon | null>(null);
  const blue2OverlayRef = useRef<google.maps.Polygon | null>(null);
  const green2OverlayRef = useRef<google.maps.Polygon | null>(null);
  const yellow3OverlayRef = useRef<google.maps.Polygon | null>(null);
  const blue3OverlayRef = useRef<google.maps.Polygon | null>(null);
  const red3OverlayRef = useRef<google.maps.Polygon | null>(null);
  const captOverlayRef = useRef<google.maps.Polygon | null>(null);
  const rc4OverlayRef = useRef<google.maps.Polygon | null>(null);
  const rvrcOverlayRef = useRef<google.maps.Polygon | null>(null);
  const tembusuOverlayRef = useRef<google.maps.Polygon | null>(null);
  const valourOverlayRef = useRef<google.maps.Polygon | null>(null);
  const orangeLabelRef = useRef<google.maps.OverlayView | null>(null);
  const blueLabelRef = useRef<google.maps.OverlayView | null>(null);
  const darkBlueLabelRef = useRef<google.maps.OverlayView | null>(null);
  const yellowLabelRef = useRef<google.maps.OverlayView | null>(null);
  const darkOrangeLabelRef = useRef<google.maps.OverlayView | null>(null);
  const cdeLabelRef = useRef<google.maps.OverlayView | null>(null);
  const fassLabelRef = useRef<google.maps.OverlayView | null>(null);
  const combizLabelRef = useRef<google.maps.OverlayView | null>(null);
  const lawLabelRef = useRef<google.maps.OverlayView | null>(null);
  const greenLabelRef = useRef<google.maps.OverlayView | null>(null);
  const yellowOverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const blueOverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const redOverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const red2OverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const blue2OverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const green2OverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const yellow3OverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const blue3OverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const red3OverlayLabelRef = useRef<google.maps.OverlayView | null>(null);
  const captLabelRef = useRef<google.maps.OverlayView | null>(null);
  const rc4LabelRef = useRef<google.maps.OverlayView | null>(null);
  const rvrcLabelRef = useRef<google.maps.OverlayView | null>(null);
  const tembusuLabelRef = useRef<google.maps.OverlayView | null>(null);
  const valourLabelRef = useRef<google.maps.OverlayView | null>(null);

  return {
    campusBorderRef,
    campusOverlayRef,
    d1RouteRef,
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
  };
};

export type CampusOverlayRefs = ReturnType<typeof useCampusOverlayRefs>;
