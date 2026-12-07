import React from 'react';
import { Polygon } from 'react-native-maps';

import { NUS_CAMPUS_BOUNDARY } from '@/lib/map-boundaries';

export function CampusOverlay() {
  return (
    <>
      {/* Campus Boundary - always shown */}
      <Polygon
        coordinates={NUS_CAMPUS_BOUNDARY}
        strokeColor="#274F9C"
        strokeWidth={2}
        fillColor="transparent"
      />

      {/* Dark overlay outside campus - two tessellating polygons (no holes prop) */}
      {/* The holes prop is broken on Android/Google Maps (known react-native-maps bug). */}
      {/* Instead, split campus boundary in half and create two simple polygons that */}
      {/* each trace half the boundary + far-off world points. Campus = gap between them. */}
      {/* This is the same proven approach used by the web implementation. */}

      {/* Top overlay - north half of campus boundary + far-off points covering north */}
      <Polygon
        coordinates={[
          ...NUS_CAMPUS_BOUNDARY.slice(0, 26),
          { latitude: 1.314415799754581, longitude: 103.76018809355106 },
          { latitude: 0.4330389574208255, longitude: 61.93316067193789 },
          { latitude: 53.278578905253895, longitude: 57.19774758350203 },
          { latitude: 51.23464389578209, longitude: 168.81884133350204 },
          { latitude: 1.142880113710714, longitude: 171.45556008350204 },
          { latitude: 1.2924711660087167, longitude: 103.79623264668385 },
          NUS_CAMPUS_BOUNDARY[0],
        ]}
        strokeWidth={0}
        strokeColor="transparent"
        fillColor="rgba(0, 0, 0, 0.222)"
        tappable={false}
      />

      {/* Bottom overlay - south half of campus boundary + far-off points covering south */}
      <Polygon
        coordinates={[
          ...NUS_CAMPUS_BOUNDARY.slice(25),
          { latitude: 1.2924711660087167, longitude: 103.79623264668385 },
          { latitude: 1.142880113710714, longitude: 171.45556008350204 },
          { latitude: -61.06998094801668, longitude: 167.55930473224873 },
          { latitude: -57.10164716693408, longitude: 64.90305473224875 },
          { latitude: 0.4330389574208255, longitude: 61.93316067193789 },
          { latitude: 1.314415799754581, longitude: 103.76018809355106 },
          NUS_CAMPUS_BOUNDARY[25],
        ]}
        strokeWidth={0}
        strokeColor="transparent"
        fillColor="rgba(0, 0, 0, 0.222)"
        tappable={false}
      />
    </>
  );
}
