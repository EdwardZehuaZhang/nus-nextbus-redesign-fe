// Create marker with custom color
export const createMarker = ({
  position,
  map,
  title,
  color,
  scale,
  onClick,
}: {
  position: { lat: number; lng: number };
  map: google.maps.Map;
  title: string;
  color: string;
  scale: number;
  onClick?: () => void;
}): google.maps.Marker | null => {
  // Validate coordinates
  if (
    typeof position.lat !== 'number' ||
    typeof position.lng !== 'number' ||
    isNaN(position.lat) ||
    isNaN(position.lng)
  ) {
    console.warn(`Invalid coordinates for marker "${title}":`, position);
    return null;
  }

  const marker = new google.maps.Marker({
    position,
    map,
    title,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      scale,
      fillColor: color,
      fillOpacity: 1,
      strokeColor: '#FFFFFF',
      strokeWeight: 2,
    },
  });
  if (onClick) {
    marker.addListener('click', onClick);
  }
  return marker;
};

// Create SVG for user location marker with directional arrow
export const createUserLocationSVG = (heading: number = 0): string => {
  return `
    <svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <!-- Outer glow -->
      <circle cx="24" cy="24" r="20" fill="#4285F4" opacity="0.2"/>
      <!-- Main circle -->
      <circle cx="24" cy="24" r="12" fill="#4285F4" stroke="white" stroke-width="3"/>
      <!-- Directional arrow -->
      <g transform="rotate(${heading} 24 24)">
        <path d="M 24 8 L 28 18 L 24 16 L 20 18 Z" fill="white"/>
      </g>
    </svg>
  `;
};

// Create SVG for destination marker (pin only, no circle)
export const createDestinationPinSVG = (): string => {
  return `
    <svg width="24" height="36" viewBox="0 0 24 36" xmlns="http://www.w3.org/2000/svg">
      <!-- Pin shape -->
      <path d="M 12 0 C 5.373 0 0 5.373 0 12 C 0 21 12 36 12 36 S 24 21 24 12 C 24 5.373 18.627 0 12 0 Z" 
            fill="#274F9C" stroke="white" stroke-width="1.5"/>
      <!-- Inner circle -->
      <circle cx="12" cy="12" r="4.5" fill="white"/>
    </svg>
  `;
};
