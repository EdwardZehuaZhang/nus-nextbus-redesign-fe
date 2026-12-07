import React from 'react';

import { getSportsFacilityColor, type SportsFacility } from '@/data/sports-facilities';
import { type CurrentMapType } from '@/features/map/web/types';

export const SportsFacilityDetailsCard: React.FC<{
  selectedSportsFacility: SportsFacility;
  currentMapType: CurrentMapType;
  onClose: () => void;
}> = ({ selectedSportsFacility, currentMapType, onClose }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: '84px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 999999,
        width: '90%',
        maxWidth: '400px',
        backgroundColor: currentMapType === 'dark' ? '#1e1e1e' : 'white',
        borderRadius: '12px',
        boxShadow: currentMapType === 'dark' 
          ? '0 4px 12px rgba(0, 0, 0, 0.5)' 
          : '0 4px 12px rgba(0, 0, 0, 0.15)',
        overflow: 'hidden',
        pointerEvents: 'auto',
        color: currentMapType === 'dark' ? '#ffffff' : '#000000',
      }}
    >
      {/* Header with close button */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px',
          borderBottom: currentMapType === 'dark' ? '1px solid #333' : '1px solid #e5e7eb',
        }}
      >
        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
          {selectedSportsFacility.name}
        </h3>
        <button
          onClick={() => onClose()}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '0',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: currentMapType === 'dark' ? '#999' : '#666',
          }}
        >
          ×
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: '16px' }}>
        {selectedSportsFacility.address && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              fontSize: '12px', 
              fontWeight: '600', 
              color: currentMapType === 'dark' ? '#999' : '#666',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Location
            </div>
            <div style={{ fontSize: '15px', lineHeight: '1.5' }}>
              {selectedSportsFacility.address}
            </div>
          </div>
        )}

        {selectedSportsFacility.hours && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ 
              fontSize: '12px', 
              fontWeight: '600', 
              color: currentMapType === 'dark' ? '#999' : '#666',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Operating Hours
            </div>
            <div style={{ fontSize: '15px' }}>
              {selectedSportsFacility.hours}
            </div>
          </div>
        )}

        {/* Directions button */}
        <a
          href={selectedSportsFacility.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            width: '100%',
            padding: '12px',
            backgroundColor: getSportsFacilityColor(selectedSportsFacility.type),
            color: 'white',
            textAlign: 'center',
            textDecoration: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '15px',
            transition: 'background-color 0.2s',
          }}
          onMouseEnter={(e) => {
            const baseColor = getSportsFacilityColor(selectedSportsFacility.type);
            // Darken the color on hover
            e.currentTarget.style.backgroundColor = baseColor.replace(/^#/, '#') + 'dd';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = getSportsFacilityColor(selectedSportsFacility.type);
          }}
        >
          Open in Google Maps
        </a>
      </div>
    </div>
  );
};
