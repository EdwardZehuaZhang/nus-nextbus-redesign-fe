// Generate custom map style based on zoom level to hide/show POI, road, and transit labels
export const buildCustomMapStyle = (currentZoom: number) => {
  const showPOI = currentZoom >= 17;
  const showRoadTransit = currentZoom >= 18;

  // Always hide region/locality labels (Clementi, Queenstown, Holland Village, etc.)
  // and country/geographic labels (Singapore, Malaysia, Sentosa, Bukom Island, etc.)
  const baseStyles = [
    {
      featureType: 'administrative.locality',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'administrative.neighborhood',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'administrative.country',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'administrative.province',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'administrative.land_parcel',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'landscape',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'water',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
  ];

  // Three-tier visibility:
  // < 16: hide POI, business, road, transit labels
  // 16: show POI and business; hide road and transit
  // >= 17: show POI, business, road, and transit (keep base hidden labels)

  // At zoom >= 17, show all details except base hidden labels
  if (showRoadTransit) {
    return baseStyles;
  }

  // At zoom >= 16 but < 17, show POI and business; hide road and transit
  if (showPOI) {
    return [
      ...baseStyles,
      {
        featureType: 'road',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
      },
      {
        featureType: 'transit',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
      },
    ];
  }

  // Zoom < 16: hide POI and business, and road/transit labels
  return [
    ...baseStyles,
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'poi.business',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'road',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
    {
      featureType: 'transit',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
  ];
};
