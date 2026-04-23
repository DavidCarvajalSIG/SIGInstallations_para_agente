/**
 * store.ts
 * Central Zustand store for CamPlanner GIS.
 * Manages ALL device instances (cameras + static), map viewport, and UI state.
 */
import { create } from 'zustand';
import type { CatalogItem } from './catalog';
import { CATALOG_MAP } from './catalog';

// Re-export so components only need to import from store
export type { CatalogItem };

// ─── Device Instance ──────────────────────────────────────────────────────────

/**
 * A single device placed on the map.
 * `catalogoId` references the hardware spec in DEVICE_CATALOG.
 * Works for both cameras (with FOV) and static devices (icon-only).
 */
export interface DeviceInstance {
  instanceId: string;
  catalogoId: string;
  /** Sequential number per device SUBTYPE (dome #1, speaker #1 are independent) */
  numero: number;
  /** Auto-generated: "Camera (Dome) #3", "Speaker #1" */
  displayLabel: string;
  lat: number;
  lng: number;
  /** North = 0°, clockwise. Used by cameras only. */
  rotacionBase: number;
  /** Area assignment for BOM report grouping */
  area: string;
  // ── Camera-specific mutable fields ──
  distance?: number;
  fov?: number;
}

// ─── Zustand Store ─────────────────────────────────────────────────────────────

interface AppState {
  devices: DeviceInstance[];
  selectedInstanceId: string | null;
  mapCenter: { lat: number; lng: number };
  mapZoom: number;
  showReport: boolean;
  projectName: string;

  setMapCenter: (center: { lat: number; lng: number }) => void;
  setMapZoom: (zoom: number) => void;
  addDevice: (device: Omit<DeviceInstance, 'numero' | 'displayLabel'>) => void;
  updateDevice: (instanceId: string, updates: Partial<DeviceInstance>) => void;
  removeDevice: (instanceId: string) => void;
  setSelectedInstanceId: (id: string | null) => void;
  setShowReport: (show: boolean) => void;
  setProjectName: (name: string) => void;
}

// ─── Numbering Helper (per subtype, gap-filling) ──────────────────────────────

function assignNextNumber(devices: DeviceInstance[], catalogoId: string): number {
  const cat = CATALOG_MAP.get(catalogoId);
  if (!cat) return 1;

  // Collect numbers already used by devices of the SAME subtype
  const usedNumbers = devices
    .filter((d) => {
      const c = CATALOG_MAP.get(d.catalogoId);
      return c?.subtype === cat.subtype;
    })
    .map((d) => d.numero)
    .sort((a, b) => a - b);

  let next = 1;
  for (const n of usedNumbers) {
    if (n === next) next++;
    else if (n > next) break;
  }
  return next;
}

// ─── Display Label Builder ────────────────────────────────────────────────────

import { buildDeviceTypeLabel } from './catalog';


function buildLabel(cat: CatalogItem, numero: number): string {
  return `${buildDeviceTypeLabel(cat)} #${numero}`;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<AppState>((set) => ({
  devices: [],
  selectedInstanceId: null,
  mapCenter: { lat: 19.4326, lng: -99.1332 },
  mapZoom: 19,
  showReport: false,
  projectName: '',

  setMapCenter: (center) => set({ mapCenter: center }),
  setMapZoom: (zoom) => set({ mapZoom: zoom }),
  setShowReport: (show) => set({ showReport: show }),
  setProjectName: (name) => set({ projectName: name }),

  addDevice: (device) =>
    set((state) => {
      const cat = CATALOG_MAP.get(device.catalogoId);
      if (!cat) return state;
      const numero = assignNextNumber(state.devices, device.catalogoId);
      const displayLabel = buildLabel(cat, numero);
      
      const isCamera = cat.category === 'camera';
      const distance = isCamera ? (device.distance ?? 30) : undefined;
      const fov = isCamera ? (device.fov ?? 90) : undefined;

      return {
        devices: [...state.devices, { 
          ...device, 
          numero, 
          displayLabel,
          ...(isCamera && { distance, fov })
        }],
      };
    }),

  updateDevice: (instanceId, updates) =>
    set((state) => ({
      devices: state.devices.map((d) =>
        d.instanceId === instanceId ? { ...d, ...updates } : d
      ),
    })),

  removeDevice: (instanceId) =>
    set((state) => ({
      devices: state.devices.filter((d) => d.instanceId !== instanceId),
      selectedInstanceId:
        state.selectedInstanceId === instanceId ? null : state.selectedInstanceId,
    })),

  setSelectedInstanceId: (id) => set({ selectedInstanceId: id }),
}));

// ─── Derived Selectors ─────────────────────────────────────────────────────────

/** Returns sorted unique area strings from all devices (for autocomplete) */
export function selectUniqueAreas(devices: DeviceInstance[]): string[] {
  const set = new Set<string>();
  for (const d of devices) {
    if (d.area?.trim()) set.add(d.area.trim());
  }
  return [...set].sort();
}
