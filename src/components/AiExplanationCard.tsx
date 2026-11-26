import React from 'react';
import { Sparkles, Info } from 'lucide-react';

interface AiExplanationCardProps {
  explanation: {
    overview: string;
    scheduleTradeoffs: string;
    indoorAdvice: string;
    sustainableCommuteAdvice: string;
    isFallbackExplanation: boolean;
    disclaimer: string;
  };
}

export const AiExplanationCard: React.FC<AiExplanationCardProps> = ({ explanation }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-brand-600 to-indigo-500 rounded-xl text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>Gemini GenAI Explanation & Trade-Off Analysis</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                explanation.isFallbackExplanation
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-brand-500/10 text-brand-300 border-brand-500/30'
              }`}>
                {explanation.isFallbackExplanation ? 'Deterministic Verified Fallback' : 'Gemini 1.5 Flash Verified'}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Natural language explanation of routine adjustments strictly bounded by validated plan data.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Overview */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400 block font-mono">
            Winter Smog Atmospheric Pattern
          </span>
          <p className="text-xs text-slate-200 leading-relaxed">
            {explanation.overview}
          </p>
        </div>

        {/* Schedule Tradeoffs */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 block font-mono">
            Schedule Trade-Offs & Fixed Locks
          </span>
          <p className="text-xs text-slate-200 leading-relaxed">
            {explanation.scheduleTradeoffs}
          </p>
        </div>
      </div>

      {/* Non-medical Disclaimer */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-500 font-mono">
        <Info className="w-4 h-4 text-slate-500 shrink-0" />
        <span>{explanation.disclaimer}</span>
      </div>
    </div>
  );
};
