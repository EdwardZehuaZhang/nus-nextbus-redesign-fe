
import { NUS_CAMPUS_BOUNDARY } from '@/features/map/web/constants/campus-boundary';
import { BUS_ROUTE_STROKE_WEIGHT } from '@/features/map/web/constants/map-config';
import { D1_BUS_ROUTE, TEST_FLIGHT_PATH } from '@/features/map/web/constants/route-data';

// Helper function to create test polyline
export const createTestPolyline = (map: google.maps.Map): google.maps.Polyline => {
  console.log('🎨 Creating test polyline using Google Maps example...');
  const flightPath = new google.maps.Polyline({
    path: TEST_FLIGHT_PATH,
    geodesic: true,
    strokeColor: '#FF0000',
    strokeOpacity: 1.0,
    strokeWeight: 2,
  });
  flightPath.setMap(map);
  console.log(
    '✅ Test polyline created with',
    TEST_FLIGHT_PATH.length,
    'points'
  );
  return flightPath;
};

// Helper to create overlay polygons
export const createOverlayPolygons = (map: google.maps.Map) => {
  // Top side of campus coordinates (indices 0-24 from NUS_CAMPUS_BOUNDARY)
  const topCampusBoundary = [
    { lat: 1.2943662309653878, lng: 103.78561449648741 }, // Start - Northeast
    { lat: 1.295629533832989, lng: 103.78570662970284 }, // East side
    { lat: 1.2964131927699438, lng: 103.78474048652491 },
    { lat: 1.2971829857279495, lng: 103.78386032960005 },
    { lat: 1.2980348448645642, lng: 103.78261664943643 },
    { lat: 1.299016774461335, lng: 103.78136595028842 }, // East moving north
    { lat: 1.3029143562052712, lng: 103.77446862100085 }, // North section
    { lat: 1.303151281280304, lng: 103.77460154905552 },
    { lat: 1.3034087067348328, lng: 103.77534183874363 },
    { lat: 1.3035588715711455, lng: 103.77612504377598 },
    { lat: 1.303773392750353, lng: 103.77621087446445 },
    { lat: 1.304245339280276, lng: 103.77533110990757 },
    { lat: 1.3046138571244286, lng: 103.77495691134023 },
    { lat: 1.3055309346530188, lng: 103.77449557138966 },
    { lat: 1.3066008972191312, lng: 103.77416548860828 },
    { lat: 1.3077047227793976, lng: 103.77381428625108 },
    { lat: 1.3084233674722994, lng: 103.77384647275926 },
    { lat: 1.3087451486113482, lng: 103.77318128492357 },
    { lat: 1.3089923524537435, lng: 103.77225779681622 },
    { lat: 1.3088830354209653, lng: 103.7721214242881 }, // Northernmost
    { lat: 1.3087339734818089, lng: 103.77190715566871 }, // West side - detailed
    { lat: 1.3078222601432248, lng: 103.77176768079994 },
    { lat: 1.3069480876310884, lng: 103.7715799261689 },
    { lat: 1.3063560101595701, lng: 103.77149302273688 },
    { lat: 1.3055569194945853, lng: 103.77151984482703 },
  ];

  // Close the polygon with corner points
  const topPath = [
    ...topCampusBoundary,
    { lat: 1.314415799754581, lng: 103.76018809355106 },
    { lat: 0.4330389574208255, lng: 61.93316067193789 },
    { lat: 53.278578905253895, lng: 57.19774758350203 },
    { lat: 51.23464389578209, lng: 168.81884133350204 },
    { lat: 1.142880113710714, lng: 171.45556008350204 },
    { lat: 1.2924711660087167, lng: 103.79623264668385 },
    topCampusBoundary[0], // Close back to start
  ];

  const topOverlay = new google.maps.Polygon({
    paths: topPath,
    strokeColor: 'transparent',
    strokeOpacity: 0,
    strokeWeight: 0,
    fillColor: '#000000',
    fillOpacity: 0.4, // Increased opacity for more prominent dimming effect
    clickable: false, // Allow clicking through to get coordinates
  });
  topOverlay.setMap(map);

  // Bottom side of campus coordinates - red polyline for debugging
  const bottomCampusBoundary = [
    { lat: 1.305554861947453, lng: 103.77152132256184 },
    { lat: 1.304473588120397, lng: 103.77149302273688 },
    { lat: 1.3037171894968482, lng: 103.77150484046012 },
    { lat: 1.302750677686299, lng: 103.77118372403778 },
    { lat: 1.3020698524027086, lng: 103.77099060498871 },
    { lat: 1.3012472030893474, lng: 103.77056795468503 },
    { lat: 1.3004963781296934, lng: 103.77021390309507 },
    { lat: 1.300017465449572, lng: 103.77005612296252 },
    { lat: 1.2995616072428888, lng: 103.77004002970843 },
    { lat: 1.299193641975826, lng: 103.7700115678755 },
    { lat: 1.2981468814221626, lng: 103.76995129279705 },
    { lat: 1.2973209729406299, lng: 103.7698708265266 },
    { lat: 1.2966563051388456, lng: 103.76984400443645 },
    { lat: 1.2961151920525682, lng: 103.76989764861675 },
    { lat: 1.2954716265086261, lng: 103.76988691978069 },
    { lat: 1.2950290338877501, lng: 103.76983627542921 },
    { lat: 1.2946107161234566, lng: 103.76973435148665 },
    { lat: 1.2940529589970695, lng: 103.76949831709334 },
    { lat: 1.2934862064901609, lng: 103.76941101238496 },
    { lat: 1.2929552643776931, lng: 103.76980261490114 },
    { lat: 1.2926311430419277, lng: 103.77020755977628 },
    { lat: 1.2924327100773505, lng: 103.77058664571788 },
    { lat: 1.2924112578640436, lng: 103.77112308752086 },
    { lat: 1.2923917629470145, lng: 103.7727573735903 },
    { lat: 1.2922952279841184, lng: 103.77346211262126 },
    { lat: 1.2919359033677567, lng: 103.77371960468669 },
    { lat: 1.2916087570310637, lng: 103.77399319000621 },
    { lat: 1.2910784461615918, lng: 103.7750322099925 },
    { lat: 1.2906846450955234, lng: 103.77637263420257 },
    { lat: 1.2905452056098337, lng: 103.77699490669403 },
    { lat: 1.290390516588578, lng: 103.77721288070991 },
    { lat: 1.2901116375773143, lng: 103.77799072132423 },
    { lat: 1.2901623392994492, lng: 103.77831545051404 },
    { lat: 1.2904217289875417, lng: 103.77870809330916 },
    { lat: 1.2909848499678647, lng: 103.7793625523088 },
    { lat: 1.289969836877281, lng: 103.78045863684501 },
    { lat: 1.289664414595522, lng: 103.78177655326904 },
    { lat: 1.2902114465695746, lng: 103.78260267364563 },
    { lat: 1.2914664018302138, lng: 103.783750659104 },
    { lat: 1.2921070604282177, lng: 103.7845809194438 },
    { lat: 1.293134899847743, lng: 103.78561799160155 },
    { lat: 1.2943662309653878, lng: 103.78561449648741 },
  ];

  // Create red polyline for bottom boundary with connection points
  const bottomPolylinePath = [
    ...bottomCampusBoundary,
    { lat: 1.2924711660087167, lng: 103.79623264668385 },
    { lat: 1.142880113710714, lng: 171.45556008350204 },
    { lat: -61.06998094801668, lng: 167.55930473224873 },
    { lat: -57.10164716693408, lng: 64.90305473224875 },
    { lat: 0.4330389574208255, lng: 61.93316067193789 },
    { lat: 1.314415799754581, lng: 103.76018809355106 },
    { lat: 1.305554861947453, lng: 103.77152132256184 }, // Close the loop
  ];

  // Create bottom polygon with gray overlay
  const bottomOverlay = new google.maps.Polygon({
    paths: bottomPolylinePath,
    strokeColor: 'transparent',
    strokeOpacity: 0,
    strokeWeight: 0,
    fillColor: '#000000',
    fillOpacity: 0.4, // Increased opacity for more prominent dimming effect
    clickable: false, // Allow clicking through to get coordinates
  });
  bottomOverlay.setMap(map);
};

// Helper function to create D1 bus route polyline
export const createD1BusRoute = (map: google.maps.Map): google.maps.Polyline => {
  const d1Route = new google.maps.Polyline({
    path: D1_BUS_ROUTE,
    geodesic: true,
    strokeColor: '#C77DE2', // D1 light purple color
    strokeOpacity: 1.0,
    strokeWeight: BUS_ROUTE_STROKE_WEIGHT,
  });
  d1Route.setMap(map);
  return d1Route;
};

// Helper function to create campus border with gray overlay outside
export const createCampusBorderPolyline = (
  map: google.maps.Map
): { border: google.maps.Polyline; overlay: google.maps.Polygon | null } => {
  const campusBorder = new google.maps.Polyline({
    path: NUS_CAMPUS_BOUNDARY,
    geodesic: true,
    strokeColor: '#808080',
    strokeOpacity: 1.0,
    strokeWeight: 0.5,
  });
  campusBorder.setMap(map);

  createOverlayPolygons(map);

  return { border: campusBorder, overlay: null };
};
