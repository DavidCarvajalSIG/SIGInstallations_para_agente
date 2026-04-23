/**
 * components/DeviceLayer.tsx
 * Renders a single device instance on the MapLibre map.
 *
 * Strategy pattern:
 *  - camera  → FOV polygon (GeoJSON Source+Layer) + draggable marker + number label
 *  - static  → Draggable icon-only marker + number label
 *
 * Fully memoized to prevent re-renders of unchanged devices.
 */
import { memo, useMemo, useCallback, useState } from 'react';
import { Source, Layer, Marker } from 'react-map-gl/maplibre';
import type { LayerProps } from 'react-map-gl/maplibre';

import type { DeviceInstance } from '../store';
import type { CatalogItem } from '../catalog';
import {
  RENDER_STRATEGY,
  SUBTYPE_ICON_SVG,
} from '../catalog';
import {
  buildFovFeature,
  calculateFovCenter,
  calcularParametrosOpticos,
} from '../helpers/gis';

// ─── Icon HTML Builders ───────────────────────────────────────────────────────

const buildDeviceIconHTML = (cat: CatalogItem, isSelected: boolean): string => {
  const color = isSelected ? '#ef4444' : cat.category === 'camera' ? '#22d3ee' : '#a78bfa';
  const shadow = isSelected
    ? '0 0 16px rgba(239,68,68,0.8)'
    : cat.category === 'camera'
    ? '0 0 10px rgba(34,211,238,0.4)'
    : '0 0 10px rgba(167,139,250,0.4)';
  const svgPaths = SUBTYPE_ICON_SVG[cat.subtype];

  return `<div style="
    width:26px; height:26px; border-radius:50%;
    background:#0f172a; border:2px solid ${color};
    box-shadow:${shadow};
    display:flex; align-items:center; justify-content:center;
    color:${color}; cursor:pointer;
  ">
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"
         viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      ${svgPaths}
    </svg>
  </div>`;
};

const buildNumberIconHTML = (numero: number, isCamera: boolean): string => {
  const color = isCamera ? '#22d3ee' : '#a78bfa';
  return `<div style="
    background:rgba(0,0,0,0.78); border:1px solid ${color}60;
    color:${color}; font-family:Inter,sans-serif; font-size:10px;
    font-weight:700; width:20px; height:20px; border-radius:50%;
    display:flex; align-items:center; justify-content:center;
    backdrop-filter:blur(4px); line-height:1; pointer-events:none;
  ">#${numero}</div>`;
};

// ─── FOV GeoJSON Layer Styles ─────────────────────────────────────────────────

const buildFillLayerProps = (isSelected: boolean): any => ({
  type: 'fill',
  paint: {
    'fill-color': isSelected ? 'rgba(220,0,30,0.35)' : 'rgba(220,20,60,0.18)',
    'fill-opacity': 1,
  },
});

const buildLineLayerProps = (isSelected: boolean): any => ({
  type: 'line',
  paint: {
    'line-color': isSelected ? '#FF2244' : '#CC0022',
    'line-width': isSelected ? 2.5 : 1.5,
  },
});

// ─── Component ────────────────────────────────────────────────────────────────

export interface DeviceLayerProps {
  device: DeviceInstance;
  catalog: CatalogItem;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDragEnd: (id: string, lat: number, lng: number) => void;
}

const DeviceLayer = memo(({ device, catalog, isSelected, onSelect, onDragEnd }: DeviceLayerProps) => {
  const strategy = RENDER_STRATEGY[catalog.category];
  const isCamera = catalog.category === 'camera';

  // ── Coordinates (with real-time drag support) ──
  const [dragCoords, setDragCoords] = useState<{ lat: number; lng: number } | null>(null);
  const currentLat = dragCoords?.lat ?? device.lat;
  const currentLng = dragCoords?.lng ?? device.lng;

  // ── Optics (camera only) ──
  const optics = useMemo(
    () => (isCamera ? calcularParametrosOpticos(catalog, device) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isCamera, catalog, device.rotacionBase, device.distance, device.fov]
  );

  // ── FOV GeoJSON features (camera only) ──
  const baseFovFeature = useMemo(() => {
    if (!optics || !isCamera) return null;
    return buildFovFeature(currentLat, currentLng, optics.alcanceMetros, device.rotacionBase, optics.fov, {
      instanceId: device.instanceId,
    });
  }, [isCamera, optics, currentLat, currentLng, device.rotacionBase, device.instanceId]);



  // ── Number label position ──
  const labelPosition = useMemo<[number, number]>(() => {
    if (isCamera && optics) {
      return calculateFovCenter(currentLat, currentLng, optics.alcanceMetros, device.rotacionBase);
    }
    return [currentLng, currentLat]; // static: label on top of marker
  }, [isCamera, optics, currentLat, currentLng, device.rotacionBase]);

  // ── Icon HTML (memoized) ──
  const deviceIconHTML = useMemo(
    () => buildDeviceIconHTML(catalog, isSelected),
    [catalog, isSelected]
  );
  const numberIconHTML = useMemo(
    () => buildNumberIconHTML(device.numero, isCamera),
    [device.numero, isCamera]
  );

  const handleClick = useCallback(() => onSelect(device.instanceId), [onSelect, device.instanceId]);

  const handleDrag = useCallback((evt: { lngLat: { lat: number; lng: number } }) => {
    setDragCoords({ lat: evt.lngLat.lat, lng: evt.lngLat.lng });
  }, []);

  const handleDragEndInternal = useCallback(
    (evt: { lngLat: { lat: number; lng: number } }) => {
      setDragCoords(null);
      onDragEnd(device.instanceId, evt.lngLat.lat, evt.lngLat.lng);
    },
    [onDragEnd, device.instanceId]
  );

  const sourceId = `device-${device.instanceId}`;

  return (
    <>
      {/* ── FOV Polygons (cameras only) ── */}
      {strategy === 'fov' && baseFovFeature && (
        <>
          <Source id={sourceId} type="geojson" data={baseFovFeature}>
            <Layer
              id={`${sourceId}-fill`}
              {...buildFillLayerProps(isSelected)}
            />
            <Layer
              id={`${sourceId}-line`}
              {...buildLineLayerProps(isSelected)}
            />
          </Source>
        </>
      )}

      {/* ── Device Marker ── */}
      <Marker
        longitude={currentLng}
        latitude={currentLat}
        draggable
        onDrag={handleDrag}
        onDragEnd={handleDragEndInternal}
        style={{ cursor: 'pointer' }}
      >
        <div
          dangerouslySetInnerHTML={{ __html: deviceIconHTML }}
          onClick={(e) => {
            e.stopPropagation();
            handleClick();
          }}
        />
      </Marker>

      {/* ── Number Label (cameras only) ── */}
      {isCamera && (
        <Marker
          longitude={labelPosition[0]}
          latitude={labelPosition[1]}
          style={{ pointerEvents: 'none' }}
        >
          <div dangerouslySetInnerHTML={{ __html: numberIconHTML }} />
        </Marker>
      )}
    </>
  );
});
DeviceLayer.displayName = 'DeviceLayer';

export default DeviceLayer;
