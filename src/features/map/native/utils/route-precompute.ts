import simplify from 'simplify-js';

import routeCheckpointsData from '@/data/route-checkpoints.json';

import { hexToRgba } from './colors';
import { logRoute } from './log-route';

// Pre-render ALL bus routes once with stable coordinate arrays (like academic/residences)
// OPTIMIZATION: Includes coordinate simplification + pre-computed colors
export const buildAllRoutesPrecomputed = (routeColors: Record<string, string>) => {
  const codes = Object.keys(routeColors);
  const pre = codes.map((routeCode) => {
    const checkpoints = (routeCheckpointsData as Record<string, any>)[routeCode] || [];
    
    // OPTIMIZATION 1: Douglas-Peucker simplification with epsilon ~10m
    // Reduces P route from 1500+ points to ~200-350 (80-85% reduction)
    const points = checkpoints.map((pt: any) => ({
      x: pt.longitude,
      y: pt.latitude,
    }));
    const SIMPLIFICATION_EPSILON = 0.0001; // ~10 meters on ground
    const simplified = simplify(points, SIMPLIFICATION_EPSILON, true);
    
    const coordinates = simplified.map((pt: any) => ({
      latitude: pt.y,
      longitude: pt.x,
    }));
    
    // OPTIMIZATION 2: Pre-compute strokeColors array to avoid allocation on every render
    // Previously: strokeColors={coordinates.map(() => rgbaColor)} created 8 new arrays/update
    // Now: Array created once in useMemo and memoized
    const paletteColor = routeColors[routeCode] || '#000000';
    const rgbaColor = hexToRgba(paletteColor, 1);
    const strokeColorArray = coordinates.map(() => rgbaColor);
    
    logRoute(`Precomputed ${routeCode} coordinates`, {
      original: checkpoints.length,
      simplified: coordinates.length,
      reduction: `${Math.round(((checkpoints.length - coordinates.length) / checkpoints.length) * 100)}%`,
    });
    
    return { routeCode, coordinates, strokeColorArray, rgbaColor };
  });
  return pre;
};
