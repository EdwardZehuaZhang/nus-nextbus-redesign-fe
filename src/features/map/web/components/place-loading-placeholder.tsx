import React from 'react';

import { type CurrentMapType } from '@/features/map/web/types';

export const PlaceLoadingPlaceholder: React.FC<{
  currentMapType: CurrentMapType;
}> = ({ currentMapType }) => {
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
        padding: '40px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '120px',
      }}
    >
      <div
        style={{
          width: '40px',
          height: '40px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #274F9C',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
