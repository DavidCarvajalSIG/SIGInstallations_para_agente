/**
 * components/HardwareReport.tsx
 * Bill of Materials (BOM) report modal.
 * Consumes Zustand store and renders two tables:
 *  1. Coverage by Area (grouped)
 *  2. Device Summary with totals
 */
import { memo, useMemo } from 'react';
import { X, FileText, Download } from 'lucide-react';
import { useStore } from '../store';
import { CATALOG_MAP } from '../catalog';
import { generateBOMReport } from '../helpers/report';

// ─── Print / Export ───────────────────────────────────────────────────────────

const handlePrint = () => window.print();

// ─── Component ────────────────────────────────────────────────────────────────

const HardwareReport = memo(() => {
  const devices = useStore((s) => s.devices);
  const setShowReport = useStore((s) => s.setShowReport);

  const report = useMemo(
    () => generateBOMReport(devices, CATALOG_MAP),
    [devices]
  );

  return (
    <div
      className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8"
      onClick={() => setShowReport(false)}
    >
      {/* Modal panel */}
      <div
        className="relative w-full max-w-5xl bg-slate-950 border border-white/10 rounded-2xl shadow-2xl mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-white/8 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <FileText className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-200">
                Hardware Report
              </h2>
              <p className="text-[10px] text-slate-500">
                Bill of Materials · {devices.length} device{devices.length !== 1 ? 's' : ''} placed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest
                         text-slate-400 hover:text-cyan-400 border border-white/8 hover:border-cyan-500/30
                         rounded-lg transition-all duration-200"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
            <button
              onClick={() => setShowReport(false)}
              className="p-2 text-slate-600 hover:text-slate-300 hover:bg-white/5 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-10 print:p-4">

          {/* ── TABLE 1: Coverage by Area ── */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 bg-cyan-400 rounded-full" />
              <h3 className="text-xs font-black uppercase tracking-[0.15em] text-slate-300">
                Coverage by Area
              </h3>
            </div>

            {devices.length === 0 ? (
              <p className="text-sm text-slate-600 italic py-6 text-center">
                No devices placed on the map yet.
              </p>
            ) : (
              <div className="rounded-xl border border-white/8 overflow-hidden">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-800/70">
                      <th className="text-left px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 w-[35%]">
                        Area
                      </th>
                      <th className="text-left px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 w-[45%]">
                        Camera Type / Component
                      </th>
                      <th className="text-left px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 w-[20%]">
                        # Unit
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...report.coverageByArea.entries()].map(([area, rows], areaIdx) => (
                      rows.map((row, rowIdx) => (
                        <tr
                          key={row.instanceId}
                          className={`border-t border-white/5 ${
                            areaIdx % 2 === 0 ? 'bg-slate-900/50' : 'bg-slate-900/25'
                          } hover:bg-slate-800/60 transition-colors`}
                        >
                          {/* Area cell: only shown on first row of group */}
                          <td className="px-5 py-2.5">
                            {rowIdx === 0 ? (
                              <span className="text-[11px] font-bold text-cyan-300">
                                {area}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-700">└</span>
                            )}
                          </td>
                          <td className="px-5 py-2.5 text-[12px] text-slate-300">
                            {row.deviceType}
                          </td>
                          <td className="px-5 py-2.5">
                            <span className="text-[11px] font-mono font-bold text-slate-400">
                              #{row.numero}
                            </span>
                          </td>
                        </tr>
                      ))
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ── TABLE 2: Summary ── */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 bg-violet-400 rounded-full" />
              <h3 className="text-xs font-black uppercase tracking-[0.15em] text-slate-300">
                Device Summary
              </h3>
            </div>

            <div className="rounded-xl border border-white/8 overflow-hidden">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-800/70">
                    <th className="text-left px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Device Type
                    </th>
                    <th className="text-right px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 w-24">
                      QTY
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {report.summary.map((row, i) => (
                    <tr
                      key={row.deviceType}
                      className={`border-t border-white/5 ${
                        i % 2 === 0 ? 'bg-slate-900/50' : 'bg-slate-900/25'
                      }`}
                    >
                      <td className="px-5 py-2.5 text-[12px] text-slate-300">
                        {row.deviceType}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        <span className="text-[12px] font-bold font-mono text-slate-200">
                          {row.qty}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {/* Separators */}
                  <tr className="border-t border-white/10 bg-cyan-500/5">
                    <td className="px-5 py-3 text-[11px] font-black uppercase tracking-widest text-cyan-400">
                      Total Cameras
                    </td>
                    <td className="px-5 py-3 text-right text-[13px] font-black font-mono text-cyan-400">
                      {report.totalCameras}
                    </td>
                  </tr>
                  <tr className="border-t border-white/8 bg-slate-800/60">
                    <td className="px-5 py-3 text-[11px] font-black uppercase tracking-widest text-slate-300">
                      Total Devices
                    </td>
                    <td className="px-5 py-3 text-right text-[14px] font-black font-mono text-slate-200">
                      {report.totalDevices}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
});
HardwareReport.displayName = 'HardwareReport';

export default HardwareReport;
