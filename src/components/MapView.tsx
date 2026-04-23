/**
 * components/MapView.tsx
 * MapLibre GL map engine replacing Leaflet.
 * Supports pitch (3D tilt), bearing rotation, and Esri World Imagery.
 */
import { useEffect, useRef, useCallback, memo } from 'react';
import Map, {
  NavigationControl,
  ScaleControl,
  type MapRef,
  type ViewStateChangeEvent,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

import { useStore } from '../store';
import { CATALOG_MAP } from '../catalog';
import DeviceLayer from './DeviceLayer';

// ─── Esri Satellite Tile Source (MapLibre style specification) ─────────────────

const ESRI_STYLE = {
  version: 8 as const,
  sources: {
    esri: {
      type: 'raster' as const,
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© Esri, Maxar, GeoEye, Earthstar Geographics, CNES/Airbus DS, USDA, USGS, AeroGRID, IGN',
    },
  },
  layers: [
    {
      id: 'esri-satellite',
      type: 'raster' as const,
      source: 'esri',
      minzoom: 0,
      maxzoom: 22,
    },
  ],
};

// ─── Component ────────────────────────────────────────────────────────────────

interface MapViewProps {
  flyTarget: { lat: number; lng: number; timestamp: number } | null;
}

const MapView = memo(({ flyTarget }: MapViewProps) => {
  const mapRef = useRef<MapRef>(null);

  /**
   * Guard flag — prevents the Map.onClick from deselecting a device marker
   * that was JUST selected in the same click event propagation cycle.
   *
   * Flow: Marker onClick fires → sets flag → Map onClick fires → sees flag → skips deselect.
   */
  const markerClickedRef = useRef(false);

  const mapCenter = useStore((s) => s.mapCenter);
  const mapZoom = useStore((s) => s.mapZoom);
  const devices = useStore((s) => s.devices);
  const selectedInstanceId = useStore((s) => s.selectedInstanceId);
  const setMapCenter = useStore((s) => s.setMapCenter);
  const setMapZoom = useStore((s) => s.setMapZoom);
  const setSelectedInstanceId = useStore((s) => s.setSelectedInstanceId);
  const updateDevice = useStore((s) => s.updateDevice);

  // Fly to search result
  useEffect(() => {
    if (!flyTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [flyTarget.lng, flyTarget.lat],
      zoom: 18,
      pitch: 45,
      bearing: 0,
      duration: 1400,
    });
  }, [flyTarget]);

  const handleMove = useCallback((e: ViewStateChangeEvent) => {
    setMapCenter({ lat: e.viewState.latitude, lng: e.viewState.longitude });
    setMapZoom(e.viewState.zoom);
  }, [setMapCenter, setMapZoom]);

  const handleMapClick = useCallback(() => {
    // If a marker was just clicked, skip the deselect
    if (markerClickedRef.current) {
      markerClickedRef.current = false;
      return;
    }
    setSelectedInstanceId(null);
  }, [setSelectedInstanceId]);

  const handleSelect = useCallback(
    (id: string) => {
      markerClickedRef.current = true;
      setSelectedInstanceId(id);
    },
    [setSelectedInstanceId]
  );

  const handleDragEnd = useCallback(
    (id: string, lat: number, lng: number) => updateDevice(id, { lat, lng }),
    [updateDevice]
  );

  return (
    <div className="w-full h-full">
      <Map
        ref={mapRef}
        initialViewState={{
          latitude: mapCenter.lat,
          longitude: mapCenter.lng,
          zoom: mapZoom,
          pitch: 45,
          bearing: 0,
        }}
        mapStyle={ESRI_STYLE}
        onMove={handleMove}
        onClick={handleMapClick}
        dragRotate={true}
        touchZoomRotate={true}
        keyboard={true}
        style={{ width: '100%', height: '100%' }}
        attributionControl={false}
      >
        {/* Controls — top-right keeps them always visible regardless of sidebar */}
        <NavigationControl position="top-right" visualizePitch={true} />
        <ScaleControl position="bottom-left" unit="metric" />

        {/* Device layers */}
        {devices.map((device) => {
          const cat = CATALOG_MAP.get(device.catalogoId);
          if (!cat) return null;
          return (
            <DeviceLayer
              key={device.instanceId}
              device={device}
              catalog={cat}
              isSelected={selectedInstanceId === device.instanceId}
              onSelect={handleSelect}
              onDragEnd={handleDragEnd}
            />
          );
        })}
      </Map>
    </div>
  );
});
MapView.displayName = 'MapView';

export default MapView;
