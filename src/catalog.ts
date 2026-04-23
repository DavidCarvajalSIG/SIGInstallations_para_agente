/**
 * catalog.ts
 * Single source of truth for all hardware device definitions.
 *
 * Architecture:
 *  - Two top-level categories: 'camera' | 'static'
 *  - Render strategy is derived from category — no if/else chains in renderers
 *  - Camera subtypes: dome, bullet, ptz, 5mp-dome, dual-dome, multi-view, 4k-dome, hybrid-thermal
 *  - Static subtypes: speaker, subscriber-module, access-point, keyper, safe, viewing-station
 */

// ─── Category & Subtype Discriminators ───────────────────────────────────────

export type DeviceCategory = 'camera' | 'static';

export type CameraSubtype =
  | 'dome'
  | 'bullet'
  | 'ptz'
  | '5mp-dome'
  | 'dual-dome'
  | 'multi-view'
  | '4k-dome'
  | 'hybrid-thermal';

export type StaticSubtype =
  | 'speaker'
  | 'subscriber-module'
  | 'access-point'
  | 'keyper'
  | 'safe'
  | 'viewing-station';

export type DeviceSubtype = CameraSubtype | StaticSubtype;

// ─── Rendering Strategy ───────────────────────────────────────────────────────

export type RenderStrategy = 'fov' | 'icon-only';

/** Determines how a device should be rendered on the map — no conditionals in components */
export const RENDER_STRATEGY: Record<DeviceCategory, RenderStrategy> = {
  camera: 'fov',
  static: 'icon-only',
};

// ─── Lens Type System ─────────────────────────────────────────────────────────

export type LensType = 'fixed' | 'varifocal' | 'hybrid';

// ─── Base Interfaces ──────────────────────────────────────────────────────────

interface DeviceBase {
  id: string;
  name: string;
  brand: string;
  resolution: string;
  type: 'PRO' | 'CORE';
  category: DeviceCategory;
  subtype: DeviceSubtype;
}

// ─── Camera Interfaces ────────────────────────────────────────────────────────

export interface CameraItem extends DeviceBase {
  category: 'camera';
  subtype: CameraSubtype;
}





// ─── Static Device Interface ──────────────────────────────────────────────────

export interface StaticDevice extends DeviceBase {
  category: 'static';
  subtype: StaticSubtype;
}

// ─── Union Type ───────────────────────────────────────────────────────────────

export type CatalogItem = CameraItem | StaticDevice;

// ─── Catalog Data ─────────────────────────────────────────────────────────────

export const DEVICE_CATALOG: CatalogItem[] = [
  // ── CAMERAS: Dome ──────────────────────────────────────────────────────────
  {
    id: 'cam-dome-1',
    name: 'Hikvision DS-2CD2183G2-I',
    brand: 'HIKVISION',
    resolution: '8MP',
    type: 'PRO',
    category: 'camera',
    subtype: 'dome',
  },
  {
    id: 'cam-dome-2',
    name: 'Hikvision DS-2CD1143G2-I',
    brand: 'HIKVISION',
    resolution: '4MP',
    type: 'CORE',
    category: 'camera',
    subtype: 'dome',
  },

  // ── CAMERAS: Bullet ────────────────────────────────────────────────────────
  {
    id: 'cam-bullet-1',
    name: 'Hikvision DS-2CD2T47G2-L',
    brand: 'HIKVISION',
    resolution: '4MP',
    type: 'PRO',
    category: 'camera',
    subtype: 'bullet',
  },
  {
    id: 'cam-bullet-2',
    name: 'Hikvision Bullet Fija 2MP',
    brand: 'HIKVISION',
    resolution: '1080p',
    type: 'CORE',
    category: 'camera',
    subtype: 'bullet',
  },

  // ── CAMERAS: PTZ ───────────────────────────────────────────────────────────
  {
    id: 'cam-ptz-1',
    name: 'Dahua SD49425XB-HNR',
    brand: 'DAHUA',
    resolution: '4MP',
    type: 'PRO',
    category: 'camera',
    subtype: 'ptz',
  },

  // ── CAMERAS: 5MP Dome ──────────────────────────────────────────────────────
  {
    id: 'cam-5mp-dome-1',
    name: 'Axis P3265-V',
    brand: 'AXIS',
    resolution: '5MP',
    type: 'PRO',
    category: 'camera',
    subtype: '5mp-dome',
  },

  // ── CAMERAS: Dual Dome ─────────────────────────────────────────────────────
  {
    id: 'cam-dual-dome-1',
    name: 'Hikvision DS-2CD6D24FWD/NIT',
    brand: 'HIKVISION',
    resolution: '4MP Dual',
    type: 'PRO',
    category: 'camera',
    subtype: 'dual-dome',
  },

  // ── CAMERAS: Multi-View ────────────────────────────────────────────────────
  {
    id: 'cam-multiview-1',
    name: 'Axis P3245-V DualHead',
    brand: 'AXIS',
    resolution: '2x2MP',
    type: 'PRO',
    category: 'camera',
    subtype: 'multi-view',
  },

  // ── CAMERAS: 4K Dome ───────────────────────────────────────────────────────
  {
    id: 'cam-4k-dome-1',
    name: 'Hikvision DS-2CD2183G2-I(U)',
    brand: 'HIKVISION',
    resolution: '4K / 8MP',
    type: 'PRO',
    category: 'camera',
    subtype: '4k-dome',
  },

  // ── CAMERAS: Hybrid Thermal ────────────────────────────────────────────────
  {
    id: 'cam-thermal-1',
    name: 'Dahua TPC-BF5421-T',
    brand: 'DAHUA',
    resolution: '4MP + 256×192 Thermal',
    type: 'PRO',
    category: 'camera',
    subtype: 'hybrid-thermal',
  },

  // ── CAMERAS: Legacy PTZ Hybrid (TiOC) ─────────────────────────────────────
  {
    id: 'cam-hybrid-ptz-1',
    name: 'TiOC PTZ Panorámica 8MP',
    brand: 'DAHUA',
    resolution: '8MP Combinada',
    type: 'PRO',
    category: 'camera',
    subtype: 'ptz',
  },

  // ── STATIC DEVICES ─────────────────────────────────────────────────────────
  {
    id: 'static-speaker-1',
    name: 'IP Speaker — Outdoor',
    brand: 'AXIS',
    resolution: '—',
    type: 'CORE',
    category: 'static',
    subtype: 'speaker',
  },
  {
    id: 'static-sub-module-1',
    name: 'Subscriber Module',
    brand: 'Generic',
    resolution: '—',
    type: 'CORE',
    category: 'static',
    subtype: 'subscriber-module',
  },
  {
    id: 'static-ap-1',
    name: 'Wireless Access Point',
    brand: 'Ubiquiti',
    resolution: '—',
    type: 'PRO',
    category: 'static',
    subtype: 'access-point',
  },
  {
    id: 'static-keyper-1',
    name: 'KEYper Key Management',
    brand: 'KEYper Systems',
    resolution: '—',
    type: 'PRO',
    category: 'static',
    subtype: 'keyper',
  },
  {
    id: 'static-safe-1',
    name: 'Electronic Safe',
    brand: 'Generic',
    resolution: '—',
    type: 'CORE',
    category: 'static',
    subtype: 'safe',
  },
  {
    id: 'static-viewing-1',
    name: 'Viewing Station',
    brand: 'Generic',
    resolution: '—',
    type: 'CORE',
    category: 'static',
    subtype: 'viewing-station',
  },
];

/** O(1) catalog lookup map */
export const CATALOG_MAP = new Map<string, CatalogItem>(
  DEVICE_CATALOG.map((d) => [d.id, d])
);

// ─── Device Type Label ────────────────────────────────────────────────────────

/** Returns a human-readable device type label, e.g. "Camera (Dome)" or "Speaker" */
export function buildDeviceTypeLabel(cat: CatalogItem): string {
  if (cat.category === 'camera') {
    const subtypeLabel: Record<string, string> = {
      dome: 'Dome',
      bullet: 'Bullet',
      ptz: 'PTZ',
      '5mp-dome': '5MP Dome',
      'dual-dome': 'Dual Dome',
      'multi-view': 'Multi View',
      '4k-dome': '4K Dome',
      'hybrid-thermal': 'Hybrid Thermal',
    };
    return `Camera (${subtypeLabel[cat.subtype] ?? cat.subtype})`;
  }
  const staticLabel: Record<string, string> = {
    speaker: 'Speaker',
    'subscriber-module': 'Subscriber Module',
    'access-point': 'Access Point',
    keyper: 'KEYper',
    safe: 'Safe',
    'viewing-station': 'Viewing Station',
  };
  return staticLabel[cat.subtype] ?? cat.subtype;
}


// ─── Icon SVG Registry ────────────────────────────────────────────────────────
// Maps subtype → inline SVG path string for Leaflet/MapLibre DivIcon rendering

export const SUBTYPE_ICON_SVG: Record<DeviceSubtype, string> = {
  // Cameras use a video-camera icon
  dome: `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
  bullet: `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
  ptz: `<circle cx="12" cy="12" r="3"/><path d="M6 12a6 6 0 0 1 6-6"/><path d="M18 12a6 6 0 0 1-6 6"/>`,
  '5mp-dome': `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
  'dual-dome': `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
  'multi-view': `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
  '4k-dome': `<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>`,
  'hybrid-thermal': `<circle cx="12" cy="12" r="3"/><path d="M6 12a6 6 0 0 1 6-6"/><path d="M18 12a6 6 0 0 1-6 6"/>`,
  // Static devices
  speaker: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`,
  'subscriber-module': `<rect x="4" y="4" width="16" height="16" rx="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>`,
  'access-point': `<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/>`,
  keyper: `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
  safe: `<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="12" cy="12" r="3"/><path d="M12 9v-3"/><path d="M12 15v3"/>`,
  'viewing-station': `<rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>`,
};

/** Color palette for categories */
export const CATEGORY_COLORS: Record<DeviceCategory, { stroke: string; fill: string; fillAlpha: number }> = {
  camera: { stroke: '#CC0022', fill: 'rgba(220,20,60,0.25)', fillAlpha: 0.25 },
  static: { stroke: '#22d3ee', fill: 'rgba(0,212,255,0.0)', fillAlpha: 0 },
};
