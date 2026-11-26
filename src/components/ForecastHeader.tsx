import React from 'react';
import { AirQualityForecastReport } from '../types';
import { Clock, Compass, AlertTriangle, Sparkles, CloudRain } from 'lucide-react';

interface ForecastHeaderProps {
  forecast: AirQualityForecastReport;
}

export const ForecastHeader: React.FC<ForecastHeaderProps> = ({ forecast }) => {
  const getBarColor = (pm25: number) => {
    if (pm25 <= 60) return 'bg-emerald-500';
    if (pm25 <= 120) return 'bg-yellow-500';
    if (pm25 <= 250) return 'bg-orange-500';
    if (pm25 <= 350) return 'bg-rose-500';
    return 'bg-purple-600';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Top Metadata Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>{forecast.city} Winter Smog Forecast</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                forecast.isLive
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}>
                {forecast.isLive ? '● Live API Feed' : '● Documented Winter Inversion Dataset'}
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Provider: <strong className="text-slate-300">{forecast.provider}</strong> · Metric: <strong className="text-slate-300">{forecast.metric}</strong> · Units: <strong className="text-slate-300">{forecast.units}</strong>
          </p>
        </div>

        {/* Timezone and Timestamp */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
            <Compass className="w-3.5 h-3.5 text-brand-400" />
            <span>{forecast.timezone}</span>
          </span>
          <span className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Updated: {new Date(forecast.forecastTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </span>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Day Average */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Day Average PM2.5</span>
            <span className="text-xl font-black text-rose-400 font-mono">{forecast.dayAveragePM25} µg/m³</span>
            <span className="text-[10px] text-slate-500 block">Severe Winter Category</span>
          </div>
          <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Best Afternoon Window */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold block">Cleaner Solar Window</span>
            <span className="text-xl font-black text-emerald-300 font-mono">{forecast.bestWindow.start} – {forecast.bestWindow.end}</span>
            <span className="text-[10px] text-emerald-400/80 block font-mono">Avg ~{forecast.bestWindow.avgPM25} µg/m³ (Thermal mixing)</span>
          </div>
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        {/* Worst Inversion Window */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-purple-400 font-semibold block">Peak Smog Trap Window</span>
            <span className="text-xl font-black text-purple-300 font-mono">{forecast.worstWindow.start} – {forecast.worstWindow.end}</span>
            <span className="text-[10px] text-purple-400/80 block font-mono">Avg ~{forecast.worstWindow.avgPM25} µg/m³ (Boundary collapse)</span>
          </div>
          <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
            <CloudRain className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 24-Hour Diurnal Forecast Bar Chart */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300">24-Hour Diurnal PM2.5 Profile ({forecast.city})</span>
          <span className="text-[11px] text-slate-400 font-mono">Hover to inspect hourly forecast</span>
        </div>

        <div className="grid grid-cols-12 sm:grid-cols-24 gap-1 items-end h-20 bg-slate-950/60 p-2 rounded-xl border border-slate-850">
          {forecast.hourly.map((h) => {
            const heightPercent = Math.min(100, Math.max(15, Math.round((h.pm25 / 500) * 100)));
            return (
              <div
                key={h.hour}
                className="group relative flex flex-col items-center h-full justify-end"
              >
                {/* Tooltip */}
                <div className="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center z-30 pointer-events-none">
                  <div className="bg-slate-900 border border-slate-700 text-white text-[10px] font-mono p-1.5 rounded shadow-xl whitespace-nowrap">
                    <div>{h.timeStr}: <strong>{h.pm25} µg/m³</strong></div>
                    <div className="text-slate-400">{h.aqiCategory}</div>
                  </div>
                </div>

                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-sm transition-all duration-300 group-hover:opacity-80 ${getBarColor(h.pm25)}`}
                />
                <span className="text-[8px] font-mono text-slate-500 mt-1">
                  {h.hour % 3 === 0 ? h.hour : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
