/**
 * helpers/gis.ts
 * Pure GIS computation functions — no React, no Zustand dependencies.
 * All geometry is calculated in WGS84 geographic coordinates using Turf.js.
 */
import * as turf from '@turf/turf';
import type { CatalogItem } from '../catalog';
import type { DeviceInstance } from '../store';


// ─── FOV Polygon ─────────────────────────────────────────────────────────────

/**
 * Builds a geographic FOV sector polygon using Turf.js.
 * Returns coordinates in [lng, lat] order (GeoJSON standard) suitable for MapLibre.
 *
 * @param lat     Camera latitude
 * @param lng     Camera longitude
 * @param range   Max range in meters
 * @param bearing Center bearing in degrees (N=0, clockwise)
 * @param fov     Field-of-view arc in degrees
 */
export const buildSectorGeoJSON = (
  lat: number,
  lng: number,
  range: number,
  bearing: number,
  fov: number
): number[][] => {
  const center = [lng, lat];
  const radiusKm = range / 1000;
  const startAngle = bearing - fov / 2;
  const endAngle = bearing + fov / 2;

  const sector = turf.sector(center, radiusKm, startAngle, endAngle);
  // Return as GeoJSON [lng, lat] — MapLibre expects this order
  return sector.geometry.coordinates[0] as number[][];
};

/**
 * Builds a GeoJSON Feature suitable for use as a MapLibre Source.
 */
export const buildFovFeature = (
  lat: number,
  lng: number,
  range: number,
  bearing: number,
  fov: number,
  properties: Record<string, unknown> = {}
): GeoJSON.Feature<GeoJSON.Polygon> => {
  const coords = buildSectorGeoJSON(lat, lng, range, bearing, fov);
  return {
    type: 'Feature',
    properties,
    geometry: {
      type: 'Polygon',
      coordinates: [coords],
    },
  };
};

// ─── Label Position ───────────────────────────────────────────────────────────

/**
 * Returns the [lng, lat] point at 50% of the FOV range along the bearing axis.
 * This places the numeric label visually "in the middle" of the FOV cone.
 */
export const calculateFovCenter = (
  lat: number,
  lng: number,
  range: number,
  bearing: number
): [number, number] => {
  const center = [lng, lat];
  const radiusKm = (range / 1000) * 0.5;
  const destination = turf.destination(center, radiusKm, bearing);
  // Return as [lng, lat] for MapLibre Marker
  return [destination.geometry.coordinates[0], destination.geometry.coordinates[1]];
};

// ─── Optics Calculator ───────────────────────────────────────────────────────

export interface OpticsResult {
  fov: number;
  alcanceMetros: number;
}

/**
 * Pure function: computes FOV angle and range from current instance state.
 * All cameras now use a fixed default distance/fov unless modified via properties panel.
 */
export function calcularParametrosOpticos(
  cat: CatalogItem,
  cam: DeviceInstance
): OpticsResult {
  if (cat.category !== 'camera') {
    return { fov: 0, alcanceMetros: 0 };
  }

  return {
    fov: cam.fov ?? 90,
    alcanceMetros: cam.distance ?? 30,
  };
}
