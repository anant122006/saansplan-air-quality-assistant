import React from 'react';
import { HouseholdPlanResponse } from '../types';
import { Lock, CheckCircle2, Clock } from 'lucide-react';

interface TimelineComparisonProps {
  plan: HouseholdPlanResponse;
}

export const TimelineComparison: React.FC<TimelineComparisonProps> = ({ plan }) => {
  const getPMPillColor = (pm25: number | null) => {
    if (pm25 === null) return 'bg-slate-800 text-slate-400 border-slate-700';
    if (pm25 <= 100) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    if (pm25 <= 250) return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    if (pm25 <= 350) return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
    return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <span>Daily Routine Side-by-Side Timeline</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare your baseline usual schedule against the air-quality optimized schedule.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1 text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-850">
            <Lock className="w-3 h-3 text-amber-400" />
            <span>Time Fixed Locked</span>
          </span>
          <span className="flex items-center gap-1 text-emerald-300 bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-800/40">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Optimized Slot</span>
          </span>
        </div>
      </div>

      {/* Side-by-Side Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* LEFT COLUMN: USUAL DAY (Baseline) */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-850">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-500" />
              <h4 className="text-sm font-bold text-slate-200">Usual Baseline Day</h4>
            </div>
            <span className="text-[11px] font-mono text-slate-500">Unoptimized</span>
          </div>

          <div className="space-y-3">
            {plan.usualDayTimeline.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-900/90 border border-slate-800/90 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-sm font-bold font-mono text-white">{item.time}</span>
                    <span className="text-[11px] text-slate-400">({item.durationMinutes}m)</span>
                  </div>

                  {item.isFixed && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      <Lock className="w-2.5 h-2.5" />
                      <span>Fixed</span>
                    </span>
                  )}
                </div>

                <div className="text-xs font-semibold text-slate-200">{item.title}</div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-850 text-xs">
                  <span className="text-[11px] text-slate-400">Forecast PM2.5:</span>
                  <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${getPMPillColor(item.forecastPM25)}`}>
                    {item.forecastPM25 !== null ? `${item.forecastPM25} µg/m³` : 'N/A'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: SUGGESTED DAY (Air-Optimized) */}
        <div className="bg-gradient-to-b from-brand-950/20 to-slate-950 border border-brand-500/30 rounded-xl p-4 space-y-3 shadow-md shadow-brand-500/5">
          <div className="flex items-center justify-between pb-2 border-b border-brand-500/20">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-brand-400 animate-pulse" />
              <h4 className="text-sm font-bold text-brand-300">Suggested Air-Optimized Day</h4>
            </div>
            <span className="text-[11px] font-mono font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
              Cleaner Smog Windows
            </span>
          </div>

          <div className="space-y-3">
            {plan.suggestedDayTimeline.map((item, idx) => {
              const matchedComparison = plan.comparisons.find(c => c.id === item.activityId);
              const moved = matchedComparison?.moved;
              const delta = matchedComparison?.pm25Delta;

              return (
                <div
                  key={idx}
                  className={`rounded-xl p-3.5 space-y-2 border transition ${
                    moved
                      ? 'bg-emerald-950/30 border-emerald-500/50 shadow-sm shadow-emerald-500/10'
                      : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-brand-400" />
                      <span className="text-sm font-bold font-mono text-white">{item.time}</span>
                      <span className="text-[11px] text-slate-400">({item.durationMinutes}m)</span>
                    </div>

                    {item.isFixed ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Fixed (Preserved)</span>
                      </span>
                    ) : moved ? (
                      <span className="text-[10px] font-extrabold uppercase text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/40">
                        Moved for Cleaner Air
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                        Original Time Kept
                      </span>
                    )}
                  </div>

                  <div className="text-xs font-semibold text-slate-100 flex items-center justify-between">
                    <span>{item.title}</span>
                    {moved && matchedComparison && (
                      <span className="text-[10px] font-mono text-slate-400 line-through">
                        was {matchedComparison.originalTime}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-xs">
                    <span className="text-[11px] text-slate-400">Forecast PM2.5:</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${getPMPillColor(item.forecastPM25)}`}>
                        {item.forecastPM25 !== null ? `${item.forecastPM25} µg/m³` : 'N/A'}
                      </span>
                      {delta !== null && delta !== undefined && delta < 0 && (
                        <span className="text-[10px] font-bold font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          {delta} µg/m³
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
