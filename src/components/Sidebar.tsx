/**
 * components/Sidebar.tsx
 * Left panel: location autocomplete search + device catalog browser.
 * Catalog split into two tabs: Cameras | Equipment.
 */
import React, { useState, useCallback, useEffect, useRef, useMemo, memo } from 'react';
import { Search, Video, X, Plus, Ruler, Zap, ChevronDown } from 'lucide-react';
import { OpenStreetMapProvider } from 'leaflet-geosearch';

import { useStore, type DeviceInstance } from '../store';
import { DEVICE_CATALOG, type CatalogItem } from '../catalog';
import type { LensFixedCamera, LensVarifocalCamera, LensHybridCamera } from '../catalog';

// ─── Autocomplete Search ──────────────────────────────────────────────────────

interface SearchResult { label: string; x: number; y: number; }

interface AutocompleteSearchProps {
  onSelect: (lat: number, lng: number, label: string) => void;
}

const AutocompleteSearch = ({ onSelect }: AutocompleteSearchProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const provider = useMemo(() => new OpenStreetMapProvider(), []);

  const search = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!q.trim()) { setResults([]); setOpen(false); return; }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await provider.search({ query: q });
        setResults(res.slice(0, 6) as SearchResult[]);
        setOpen(true);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 380);
  }, [provider]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
        <input
          className="w-full bg-slate-800/60 border border-white/8 text-[11px] text-slate-200
                     placeholder:text-slate-600 py-2.5 pl-8 pr-8 rounded-lg
                     focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all duration-200"
          placeholder="Buscar ubicación..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); search(e.target.value); }}
          onFocus={() => results.length > 0 && setOpen(true)}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-3.5 h-3.5 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        )}
        {query && !loading && (
          <button
            onClick={() => { setQuery(''); setResults([]); setOpen(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-50
                        bg-slate-800/95 backdrop-blur-xl border border-white/10
                        rounded-lg shadow-2xl shadow-black/50 overflow-hidden">
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => { setQuery(r.label); setOpen(false); setResults([]); onSelect(r.y, r.x, r.label); }}
              className="w-full text-left px-3 py-2.5 text-[11px] text-slate-300
                         hover:bg-cyan-500/10 hover:text-cyan-300 border-b border-white/5 last:border-0
                         transition-colors flex items-start gap-2"
            >
              <ChevronDown className="w-3 h-3 mt-0.5 shrink-0 text-slate-600 -rotate-90" />
              <span className="line-clamp-2 leading-relaxed">{r.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Catalog Item Card ────────────────────────────────────────────────────────

const CatalogCard = memo(({ item, onAdd }: { item: CatalogItem; onAdd: (id: string) => void }) => {
  const isCamera = item.category === 'camera';
  const irRange = isCamera ? (item as LensFixedCamera).irRange : null;

  let lensTag = '';
  if (isCamera) {
    if ((item as LensFixedCamera).lensType === 'fixed') lensTag = 'Fixed';
    else if ((item as LensVarifocalCamera).lensType === 'varifocal') lensTag = 'Varifocal';
    else lensTag = 'Hybrid';
  }

  return (
    <div className="bg-slate-800/50 p-3.5 rounded-xl border border-white/5
                    hover:border-cyan-500/20 hover:bg-slate-800/80 transition-all duration-200">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className={`text-[9px] font-black uppercase tracking-widest ${
              item.type === 'PRO' ? 'text-cyan-400' : 'text-slate-500'
            }`}>{item.type}</span>
            {lensTag && (
              <>
                <span className="text-[9px] text-slate-700">·</span>
                <span className="text-[9px] font-semibold uppercase text-slate-500">{lensTag}</span>
              </>
            )}
          </div>
          <p className="text-[11px] font-semibold text-slate-200 leading-tight truncate">
            {item.name}
          </p>
        </div>
        <button
          onClick={() => onAdd(item.id)}
          className="shrink-0 w-7 h-7 rounded-lg bg-slate-700/80 hover:bg-cyan-500/20
                     border border-white/8 hover:border-cyan-500/40
                     flex items-center justify-center text-slate-400 hover:text-cyan-400
                     transition-all duration-200 active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex items-center gap-3 flex-wrap text-[10px] text-slate-500 font-medium">
        {irRange != null && (
          <span className="flex items-center gap-1">
            <Ruler className="w-3 h-3" />{irRange}m IR
          </span>
        )}
        <span>{item.resolution}</span>
      </div>
    </div>
  );
});
CatalogCard.displayName = 'CatalogCard';

// ─── Sidebar Component ──────────────────────────────────────────────────────

type TabId = 'cameras' | 'equipment';

interface SidebarProps {
  onFlyTo: (lat: number, lng: number) => void;
}

const Sidebar = ({ onFlyTo }: SidebarProps) => {
  const [activeTab, setActiveTab] = useState<TabId>('cameras');
  const addDevice = useStore((s) => s.addDevice);
  const mapCenter = useStore((s) => s.mapCenter);
  const setProjectName = useStore((s) => s.setProjectName);

  const handleFlyTo = useCallback(
    (lat: number, lng: number, label: string) => {
      // Use the first segment before a comma as the project name
      const name = label.split(',')[0].trim();
      setProjectName(name);
      onFlyTo(lat, lng);
    },
    [onFlyTo, setProjectName]
  );

  const cameras = useMemo(() => DEVICE_CATALOG.filter((d) => d.category === 'camera'), []);
  const equipment = useMemo(() => DEVICE_CATALOG.filter((d) => d.category === 'static'), []);

  const handleAdd = useCallback(
    (catalogoId: string) => {
      const cat = DEVICE_CATALOG.find((d) => d.id === catalogoId);
      if (!cat) return;

      const base: Omit<DeviceInstance, 'numero' | 'displayLabel'> = {
        instanceId: crypto.randomUUID(),
        catalogoId: cat.id,
        lat: mapCenter.lat,
        lng: mapCenter.lng,
        rotacionBase: 0,
        area: '',
      };

      if (cat.category === 'camera') {
        const cam = cat as LensVarifocalCamera;
        if (cam.lensType === 'varifocal') base.varifocal_mm = cam.rango_lente_mm[0];
        const hyb = cat as LensHybridCamera;
        if (hyb.lensType === 'hybrid') {
          base.ptz_orientacion = 0;
          base.ptz_zoom = hyb.ptz.rango_lente_mm[0];
        }
      }

      addDevice(base);
    },
    [addDevice, mapCenter]
  );

  const tabItems = activeTab === 'cameras' ? cameras : equipment;

  return (
    <aside className="relative z-[1000] flex flex-col overflow-hidden w-[280px] bg-slate-950/97 backdrop-blur-md border-r border-white/6">
      {/* Search */}
      <div className="px-5 pt-6 pb-4 border-b border-white/6">
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-600 mb-4">
          Project Manager
        </p>
        <AutocompleteSearch onSelect={handleFlyTo} />
      </div>

      {/* Tabs */}
      <div className="px-4 pt-3 pb-2 border-b border-white/6">
        <div className="flex gap-1 p-1 bg-slate-800/60 rounded-lg">
          {([
            { id: 'cameras', label: 'Cameras', icon: Video },
            { id: 'equipment', label: 'Equipment', icon: Zap },
          ] as { id: TabId; label: string; icon: React.ElementType }[]).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-md
                          text-[10px] font-bold uppercase tracking-widest transition-all duration-200 ${
                activeTab === id
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-3 h-3" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog list — min-h-0 is required for overflow-y-auto inside a flex column */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-2">
        {tabItems.map((item) => (
          <CatalogCard key={item.id} item={item} onAdd={handleAdd} />
        ))}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-white/6">
        <p className="text-[9px] text-slate-700 font-medium uppercase tracking-widest">
          SIG · CamPlanner v3
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
