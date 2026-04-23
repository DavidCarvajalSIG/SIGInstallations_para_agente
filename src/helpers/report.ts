/**
 * helpers/report.ts
 * Pure aggregation functions for BOM (Bill of Materials) report generation.
 * No circular dependencies: uses local DeviceRecord type, imports label builder from catalog.ts.
 */
import type { CatalogItem } from '../catalog';
import { buildDeviceTypeLabel } from '../catalog';

// Re-export for consumers that import from here
export { buildDeviceTypeLabel };

// Minimal local type — avoids circular dependency with store.ts
interface DeviceRecord {
  instanceId: string;
  catalogoId: string;
  numero: number;
  area?: string;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CoverageRow {
  area: string;
  deviceType: string;
  numero: number;
  instanceId: string;
}

export interface SummaryRow {
  deviceType: string;
  qty: number;
  isCamera: boolean;
}

export interface BOMReport {
  coverageByArea: Map<string, CoverageRow[]>;
  summary: SummaryRow[];
  totalCameras: number;
  totalDevices: number;
}

// ─── Aggregation ──────────────────────────────────────────────────────────────

/**
 * Generates a complete BOM report from the active device list.
 * Devices with no area are grouped under "Unassigned".
 */
export function generateBOMReport(
  devices: DeviceRecord[],
  catalogMap: Map<string, CatalogItem>
): BOMReport {
  const coverageByArea = new Map<string, CoverageRow[]>();
  const typeCountMap = new Map<string, { qty: number; isCamera: boolean }>();

  const sorted = [...devices].sort((a, b) => a.numero - b.numero);

  for (const device of sorted) {
    const cat = catalogMap.get(device.catalogoId);
    if (!cat) continue;

    const area = device.area?.trim() || 'Unassigned';
    const deviceType = buildDeviceTypeLabel(cat);
    const isCamera = cat.category === 'camera';

    const existing = coverageByArea.get(area) ?? [];
    existing.push({ area, deviceType, numero: device.numero, instanceId: device.instanceId });
    coverageByArea.set(area, existing);

    const count = typeCountMap.get(deviceType) ?? { qty: 0, isCamera };
    count.qty += 1;
    typeCountMap.set(deviceType, count);
  }

  const sortedAreaMap = new Map(
    [...coverageByArea.entries()].sort(([a], [b]) => {
      if (a === 'Unassigned') return 1;
      if (b === 'Unassigned') return -1;
      return a.localeCompare(b);
    })
  );

  const summary: SummaryRow[] = [...typeCountMap.entries()]
    .map(([deviceType, { qty, isCamera }]) => ({ deviceType, qty, isCamera }))
    .sort((a, b) => {
      if (a.isCamera !== b.isCamera) return a.isCamera ? -1 : 1;
      return a.deviceType.localeCompare(b.deviceType);
    });

  const totalCameras = summary.filter((r) => r.isCamera).reduce((sum, r) => sum + r.qty, 0);

  return { coverageByArea: sortedAreaMap, summary, totalCameras, totalDevices: devices.length };
}
