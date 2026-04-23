/**
 * App.tsx – CamPlanner GIS Engine v3
 *
 * Root layout only — all logic is distributed to dedicated components.
 *
 * Architecture:
 *  ┌─ Header          (branding + device counter + BOM report trigger)
 *  ├─ Sidebar         (autocomplete search + device catalog tabs)
 *  ├─ MapView         (MapLibre GL: pitch/bearing, FOV polygons, device markers)
 *  │   └─ DeviceLayer (per-device, memoized: FOV or icon-only)
 *  ├─ PropertyPanel   (selected device controls + area input)
 *  └─ HardwareReport  (BOM modal — conditional mount)
 */

import { useState, useCallback } from 'react';
import { FileText } from 'lucide-react';

import { useStore } from './store';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import PropertyPanel from './components/PropertyPanel';
import HardwareReport from './components/HardwareReport';

// ─── Header ───────────────────────────────────────────────────────────────────

const Header = () => {
  const devices = useStore((s) => s.devices);
  const showReport = useStore((s) => s.showReport);
  const setShowReport = useStore((s) => s.setShowReport);
  const projectName = useStore((s) => s.projectName);

  const cameraCount = devices.filter((d) => {
    const cat = d.catalogoId;
    return cat.startsWith('cam-');
  }).length;
  const totalCount = devices.length;

  return (
    <header className="absolute top-0 z-[1000] flex justify-between items-center w-full px-6 h-14
                       bg-slate-950/90 backdrop-blur-md border-b border-white/6">
      <div className="flex items-center gap-5">
        <span className="text-sm font-black tracking-[0.15em] text-cyan-400 uppercase">SLC</span>
        <div className="w-px h-4 bg-white/10" />
        <h1 className="text-sm font-medium text-slate-300 tracking-tight transition-all duration-300">
          {projectName || 'CamPlanner'}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {totalCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/8 border border-cyan-500/20 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
              {cameraCount} cam · {totalCount} total
            </span>
          </div>
        )}

        <button
          onClick={() => setShowReport(!showReport)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest
                      border transition-all duration-200 ${showReport
              ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
              : 'bg-slate-800/60 border-white/8 text-slate-400 hover:text-violet-400 hover:border-violet-500/30'
            }`}
        >
          <FileText className="w-3.5 h-3.5" />
          BOM Report
        </button>
      </div>
    </header>
  );
};

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const showReport = useStore((s) => s.showReport);
  const [flyTarget, setFlyTarget] = useState<{
    lat: number; lng: number; timestamp: number;
  } | null>(null);

  const handleFlyTo = useCallback((lat: number, lng: number) => {
    setFlyTarget({ lat, lng, timestamp: Date.now() });
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950 text-slate-200">
      <Header />

      <div className="flex flex-1 pt-14 relative overflow-hidden">
        <Sidebar onFlyTo={handleFlyTo} />

        <main className="flex-1 relative overflow-hidden">
          <MapView flyTarget={flyTarget} />
          <PropertyPanel />
        </main>
      </div>

      {/* BOM Report Modal */}
      {showReport && <HardwareReport />}
    </div>
  );
}
