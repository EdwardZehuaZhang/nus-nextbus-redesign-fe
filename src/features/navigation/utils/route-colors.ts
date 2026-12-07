// Get bus route color for internal route display
export const getBusRouteColor = (routeCode: string): string => {
  const colorMap: Record<string, string> = {
    A1: '#FF0000', // Red
    A2: '#E3CE0B', // Yellow
    D1: '#C77DE2', // Light Purple
    D2: '#6F1B6F', // Dark Purple
    E: '#00B050', // Green
    K: '#345A9B', // Blue
    L: '#BFBFBF', // Gray
  };
  return colorMap[routeCode] || '#6F1B6F'; // Default to D2 purple
};
