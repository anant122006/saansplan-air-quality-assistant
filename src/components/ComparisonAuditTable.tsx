import React from 'react';
import { ActivityComparison } from '../types';
import { Lock, Info } from 'lucide-react';

interface ComparisonAuditTableProps {
  comparisons: ActivityComparison[];
}

export const ComparisonAuditTable: React.FC<ComparisonAuditTableProps> = ({ comparisons }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <span>Inspectable Routine Comparison & Audit Trail</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Transparent breakdown of why each event was moved or held fixed. Described strictly as atmospheric forecast comparison.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-3">Activity</th>
              <th className="py-3 px-3">Constraint</th>
              <th className="py-3 px-3">Original Slot</th>
              <th className="py-3 px-3">Suggested Slot</th>
              <th className="py-3 px-3">Forecast PM2.5 Delta</th>
              <th className="py-3 px-3">Decision Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {comparisons.map((c) => {
              const isMoved = c.moved;
              const isFixed = c.isFixed;
              const delta = c.pm25Delta;

              return (
                <tr
                  key={c.id}
                  className={`hover:bg-slate-850/50 transition ${
                    isMoved ? 'bg-emerald-950/10' : ''
                  }`}
                >
                  <td className="py-3.5 px-3 font-semibold text-slate-200">
                    {c.title}
                  </td>

                  <td className="py-3.5 px-3">
                    {isFixed ? (
                      <span className="flex items-center gap-1 font-mono text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 w-fit">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Fixed</span>
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 w-fit">
                        Flexible
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 font-mono text-slate-300">
                    <div>{c.originalTime}</div>
                    <div className="text-[10px] text-slate-500">
                      {c.originalAvgPM25 !== null ? `~${c.originalAvgPM25} µg/m³` : 'N/A'}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 font-mono">
                    <div className={isMoved ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
                      {c.suggestedTime}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {c.suggestedAvgPM25 !== null ? `~${c.suggestedAvgPM25} µg/m³` : 'N/A'}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 font-mono">
                    {delta !== null && delta < 0 ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-bold border border-emerald-500/20">
                        {delta} µg/m³ cleaner
                      </span>
                    ) : delta === 0 ? (
                      <span className="text-slate-500">0 (Unchanged)</span>
                    ) : (
                      <span className="text-slate-500">N/A</span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-slate-300 max-w-xs leading-relaxed text-[11px]">
                    {c.reason}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Audit Disclaimer */}
      <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-start gap-2 text-[11px] text-slate-400">
        <Info className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
        <span>
          <strong>Methodology Note:</strong> Comparisons strictly calculate time-weighted averages across hourly atmospheric dispersion models. SaansPlan avoids inventing individual exposure numbers, medical claims, or unverified tailpipe grams.
        </span>
      </div>
    </div>
  );
};
