import React from 'react';
import { Polygon } from 'react-native-maps';

import {
  CAPT_BOUNDARY,
  EUSOFF_HALL_BOUNDARY,
  HELIX_HOUSE_BOUNDARY,
  KENT_RIDGE_HALL_BOUNDARY,
  KING_EDWARD_VII_HALL_BOUNDARY,
  LIGHTHOUSE_BOUNDARY,
  PGPR_BOUNDARY,
  PIONEER_HOUSE_BOUNDARY,
  RAFFLES_HALL_BOUNDARY,
  RC4_BOUNDARY,
  RVRC_BOUNDARY,
  SHEARES_HALL_BOUNDARY,
  TEMASEK_HALL_BOUNDARY,
  TEMBUSU_COLLEGE_BOUNDARY,
  VALOUR_HOUSE_BOUNDARY,
} from '@/lib/map-boundaries';

export function ResidencePolygons({ shouldShowResidences }: { shouldShowResidences: boolean }) {
  return (
    <>
      {/* Residence Overlays - Always rendered, visibility controlled */}
      <Polygon
        key="residence-pgpr"
        coordinates={PGPR_BOUNDARY}
        strokeColor={shouldShowResidences ? '#136207' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(19, 98, 7, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-lighthouse"
        coordinates={LIGHTHOUSE_BOUNDARY}
        strokeColor={shouldShowResidences ? '#DDB42A' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(221, 180, 42, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-pioneer"
        coordinates={PIONEER_HOUSE_BOUNDARY}
        strokeColor={shouldShowResidences ? '#2F3487' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(47, 52, 135, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-helix"
        coordinates={HELIX_HOUSE_BOUNDARY}
        strokeColor={shouldShowResidences ? '#A51C38' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(165, 28, 56, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-sheares"
        coordinates={SHEARES_HALL_BOUNDARY}
        strokeColor={shouldShowResidences ? '#CC5500' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(204, 85, 0, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-kentridge"
        coordinates={KENT_RIDGE_HALL_BOUNDARY}
        strokeColor={shouldShowResidences ? '#1E3A8A' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(30, 58, 138, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-temasek"
        coordinates={TEMASEK_HALL_BOUNDARY}
        strokeColor={shouldShowResidences ? '#4A5568' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(74, 85, 104, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-eusoff"
        coordinates={EUSOFF_HALL_BOUNDARY}
        strokeColor={shouldShowResidences ? '#B8860B' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(184, 134, 11, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-kingedward"
        coordinates={KING_EDWARD_VII_HALL_BOUNDARY}
        strokeColor={shouldShowResidences ? '#8B0000' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(139, 0, 0, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-raffles"
        coordinates={RAFFLES_HALL_BOUNDARY}
        strokeColor={shouldShowResidences ? '#2D5016' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(45, 80, 22, 0.2)' : 'transparent'
        }
        tappable={false}
      />
      <Polygon
        key="residence-capt"
        coordinates={CAPT_BOUNDARY}
        strokeColor={shouldShowResidences ? '#7B123A' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(123, 18, 58, 0.2)' : 'transparent'
        }
        tappable={shouldShowResidences}
      />
      <Polygon
        key="residence-rc4"
        coordinates={RC4_BOUNDARY}
        strokeColor={shouldShowResidences ? '#219181' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(33, 145, 129, 0.2)' : 'transparent'
        }
        tappable={shouldShowResidences}
      />
      <Polygon
        key="residence-rvrc"
        coordinates={RVRC_BOUNDARY}
        strokeColor={shouldShowResidences ? '#48256A' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(72, 37, 106, 0.2)' : 'transparent'
        }
        tappable={shouldShowResidences}
      />
      <Polygon
        key="residence-tembusu"
        coordinates={TEMBUSU_COLLEGE_BOUNDARY}
        strokeColor={shouldShowResidences ? '#02522F' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(2, 82, 47, 0.2)' : 'transparent'
        }
        tappable={shouldShowResidences}
      />
      <Polygon
        key="residence-valour"
        coordinates={VALOUR_HOUSE_BOUNDARY}
        strokeColor={shouldShowResidences ? '#340860' : 'transparent'}
        strokeWidth={shouldShowResidences ? 1 : 0}
        fillColor={
          shouldShowResidences ? 'rgba(52, 8, 96, 0.2)' : 'transparent'
        }
        tappable={shouldShowResidences}
      />
    </>
  );
}
