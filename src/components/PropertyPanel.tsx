/**
 * components/PropertyPanel.tsx
 * Context-sensitive properties panel for selected devices.
 * Cameras: rotation, focal length, PTZ sliders, area input.
 * Static:  area input + coordinates only.
 */
import { memo, useId } from 'react';
import { X, Trash2, MapPin } from 'lucide-react';

import { useStore, selectUniqueAreas, type DeviceInstance } from '../store';
import { CATALOG_MAP } from '../catalog';
import type { CatalogItem } from '../catalog';
import { buildDeviceTypeLabel } from '../helpers/report';

// ─── Sub-components ───────────────────────────────────────────────────────────

const SliderRow = ({
  label,
  value,
  displayValue,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  displayValue: string;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</span>
      <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
        {displayValue}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(step < 1 ? parseFloat(e.target.value) : parseInt(e.target.value))}
      className="w-full cursor-pointer"
    />
  </div>
);

const InfoCard = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-slate-800/60 border border-white/6 rounded-lg p-2.5">
    <p className="text-[9px] uppercase tracking-widest text-slate-600 font-bold mb-1">{label}</p>
    <p className="text-[10px] font-mono text-slate-300">{value}</p>
  </div>
);

// ─── Area Input ───────────────────────────────────────────────────────────────

const AreaInput = memo(({ value, onChange, existingAreas }: {
  value: string;
  onChange: (v: string) => void;
  existingAreas: string[];
}) => {
  const datalistId = useId();

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <MapPin className="w-3 h-3 text-violet-400" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Area</span>
      </div>
      <input
        type="text"
        list={datalistId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Exterior Building, Showroom..."
        className="w-full bg-slate-800/60 border border-white/8 text-[11px] text-slate-200
                   placeholder:text-slate-700 py-2.5 px-3 rounded-lg
                   focus:outline-none focus:ring-1 focus:ring-violet-500/50 focus:border-violet-500/30
                   transition-all duration-200"
      />
      <datalist id={datalistId}>
        {existingAreas.map((a) => <option key={a} value={a} />)}
      </datalist>
    </div>
  );
});
AreaInput.displayName = 'AreaInput';

// ─── Main Component ───────────────────────────────────────────────────────────

const PropertyPanel = memo(() => {
  const selectedInstanceId = useStore((s) => s.selectedInstanceId);
  const devices = useStore((s) => s.devices);
  const updateDevice = useStore((s) => s.updateDevice);
  const removeDevice = useStore((s) => s.removeDevice);
  const setSelectedInstanceId = useStore((s) => s.setSelectedInstanceId);

  const selectedDevice = devices.find((d) => d.instanceId === selectedInstanceId);
  const selectedCat = selectedDevice ? CATALOG_MAP.get(selectedDevice.catalogoId) : null;
  const existingAreas = selectUniqueAreas(devices);

  if (!selectedDevice || !selectedCat) return null;

  const update = (updates: Partial<DeviceInstance>) =>
    updateDevice(selectedDevice.instanceId, updates);

  const isCamera = selectedCat.category === 'camera';
  const deviceTypeLabel = buildDeviceTypeLabel(selectedCat);

  return (
    <aside
      className="fixed top-[72px] right-6 w-[270px] z-[1000]
                 bg-slate-900/97 backdrop-blur-2xl border border-white/8
                 rounded-2xl shadow-2xl shadow-black/60
                 flex flex-col max-h-[calc(100vh-100px)] overflow-hidden"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/6">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
              {deviceTypeLabel}
            </span>
            <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
              #{selectedDevice.numero}
            </span>
          </div>
          <p className="text-[11px] font-semibold text-slate-200 leading-tight line-clamp-1">
            {selectedCat.name}
          </p>
        </div>
        <button
          onClick={() => setSelectedInstanceId(null)}
          className="text-slate-600 hover:text-slate-400 p-1 rounded-lg hover:bg-white/5 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Controls */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">

        {/* Area assignment (all devices) */}
        <AreaInput
          value={selectedDevice.area}
          onChange={(v) => update({ area: v })}
          existingAreas={existingAreas}
        />

        {/* Camera-only controls */}
        {isCamera && (
          <>
            <div className="h-px bg-white/6" />

            <SliderRow
              label="Base Rotation"
              value={selectedDevice.rotacionBase}
              displayValue={`${selectedDevice.rotacionBase}°`}
              min={0} max={360}
              onChange={(v) => update({ rotacionBase: v })}
            />

            <SliderRow
              label="Distance (Range)"
              value={selectedDevice.distance ?? 30}
              displayValue={`${selectedDevice.distance ?? 30}m`}
              min={5} max={150} step={1}
              onChange={(v) => update({ distance: v })}
            />

            <SliderRow
              label="FOV Range (Amplitude)"
              value={selectedDevice.fov ?? 90}
              displayValue={`${selectedDevice.fov ?? 90}°`}
              min={10} max={180} step={1}
              onChange={(v) => update({ fov: v })}
            />
          </>
        )}

        {/* Coordinates (all devices) */}
        <div className="grid grid-cols-2 gap-2">
          <InfoCard label="Lat" value={selectedDevice.lat.toFixed(5)} />
          <InfoCard label="Lng" value={selectedDevice.lng.toFixed(5)} />
        </div>
      </div>

      {/* Delete */}
      <div className="px-5 py-4 border-t border-white/6">
        <button
          onClick={() => removeDevice(selectedDevice.instanceId)}
          className="w-full flex items-center justify-center gap-2 py-2.5
                     bg-red-500/8 hover:bg-red-500/18 border border-red-500/20 hover:border-red-500/40
                     text-red-400 text-[10px] font-black uppercase tracking-widest
                     rounded-xl transition-all duration-200 active:scale-[0.98]"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Remove Device
        </button>
      </div>
    </aside>
  );
});
PropertyPanel.displayName = 'PropertyPanel';

export default PropertyPanel;
