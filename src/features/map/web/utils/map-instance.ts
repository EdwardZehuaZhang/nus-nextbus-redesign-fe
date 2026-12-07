// Helper to add coordinate listener for development
export const addCoordinateListener = (map: google.maps.Map) => {
  map.addListener('rightclick', (event: google.maps.MapMouseEvent) => {
    if (event.latLng) {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();
      const coordString = `{ lat: ${lat}, lng: ${lng} },`;
      
      // Copy to clipboard
      navigator.clipboard.writeText(coordString).then(() => {
        console.log('Coordinates copied to clipboard:', coordString);
      }).catch((err) => {
        console.error('Failed to copy coordinates:', err);
        console.log(coordString); // Fallback: still log it
      });
    }
  });
};

// Helper to prevent default context menu
export const preventContextMenu = (container: HTMLDivElement) => {
  container.addEventListener('contextmenu', (e: MouseEvent) => {
    e.preventDefault();
    return false;
  });
};

// Helper to create the map instance
export const createMapInstance = (
  container: HTMLDivElement,
  initialRegion: { latitude: number; longitude: number }
): google.maps.Map => {
  const options: any = {
    center: {
      lat: initialRegion.latitude,
      lng: initialRegion.longitude,
    },
    // Increase default zoom to show a campus-centered view (matches screenshot)
    zoom: 16,
    disableDefaultUI: true, // Disable all default UI controls
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControl: false, // disables zoom buttons
    rotateControl: false, // disables camera control
    tiltControl: false, // disables camera tilt
    gestureHandling: 'greedy',
    clickableIcons: false, // Disable clicking on POI icons
    styles: [
      // Light mode by default - only hide POIs and transit labels
      {
        featureType: 'poi',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
      },
      {
        featureType: 'poi.business',
        stylers: [{ visibility: 'off' }],
      },
      // Hide transit (MRT/LRT) station names and transit line labels to
      // avoid map clutter on the campus map.
      {
        featureType: 'transit',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
      },
      {
        featureType: 'transit.station',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
      },
      {
        featureType: 'transit.station.rail',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
      },
      {
        featureType: 'transit.line',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
      },
    ],
  };

  return new google.maps.Map(container, options);
};

// Apply a vertical pixel offset so that a given LatLng appears higher on the
// viewport (useful when a bottom panel / sheet covers the lower portion of
// the screen). This uses an OverlayView projection to convert between
// container pixels and LatLngs. Positive `offsetY` moves the map content down
// so the target point appears higher; typical values: 80..160.
export const applyVerticalOffset = (
  map: google.maps.Map,
  target: { lat: number; lng: number },
  offsetY: number = 120
) => {
  try {
    const ov = new google.maps.OverlayView();
    ov.onAdd = function () {};
    ov.draw = function () {
      const proj: any = ov.getProjection?.();
      if (!proj) return;
      // fromLatLngToContainerPixel / fromContainerPixelToLatLng exist on the
      // projection; cast to any to avoid TS issues in this file.
      const point = proj.fromLatLngToContainerPixel(
        new google.maps.LatLng(target.lat, target.lng)
      );
      const shiftedPoint = new google.maps.Point(point.x, point.y + offsetY);
      const newCenter = proj.fromContainerPixelToLatLng(shiftedPoint);
      if (newCenter) {
        map.setCenter(newCenter);
      }
      // remove the overlay once done
      ov.setMap(null);
    };
    ov.setMap(map);
  } catch (err) {
    // If projection utilities aren't available for some reason, fall back to
    // a simple pixel pan which is less accurate but often good enough.
    try {
      map.panBy(0, offsetY);
    } catch (e) {
      // ignore
    }
  }
};
