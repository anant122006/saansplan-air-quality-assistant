import React from 'react';
import { SourcedAction } from '../types';
import { Home, Bike, BookOpen } from 'lucide-react';

interface ActionsPanelProps {
  indoorAction: SourcedAction;
  commuteAction: SourcedAction;
}

export const ActionsPanel: React.FC<ActionsPanelProps> = ({
  indoorAction,
  commuteAction
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* 1. Indoor Air Quality Hack */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-brand-500/10 text-brand-400 rounded-xl border border-brand-500/20">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400 font-mono">
                  Indoor Air Quality Hack
                </span>
                <h4 className="text-sm font-bold text-white">{indoorAction.title}</h4>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Effort: {indoorAction.estimatedEffort}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {indoorAction.description}
          </p>

          {/* Practical Alternative */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1">
            <span className="text-[10px] uppercase font-bold text-brand-400 block">
              Practical Action Step:
            </span>
            <p className="text-xs text-slate-200">
              {indoorAction.practicalAlternative}
            </p>
          </div>

          {/* Direct Impact */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block">
              Direct Environmental Impact:
            </span>
            <p className="text-xs text-slate-200">
              {indoorAction.directImpactExplanation}
            </p>
          </div>
        </div>

        {/* Source Citation */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
          <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">Source: {indoorAction.sourceCitation}</span>
        </div>
      </div>

      {/* 2. Sustainable Lower-Emission Commute Alternative */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 font-mono">
                  Sustainable Lower-Emission Commute
                </span>
                <h4 className="text-sm font-bold text-white">{commuteAction.title}</h4>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Effort: {commuteAction.estimatedEffort}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {commuteAction.description}
          </p>

          {/* Practical Alternative */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1">
            <span className="text-[10px] uppercase font-bold text-purple-400 block">
              Practical Transit Alternative:
            </span>
            <p className="text-xs text-slate-200">
              {commuteAction.practicalAlternative}
            </p>
          </div>

          {/* Direct Impact */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1">
            <span className="text-[10px] uppercase font-bold text-indigo-400 block">
              Direct Emission Reduction Impact:
            </span>
            <p className="text-xs text-slate-200">
              {commuteAction.directImpactExplanation}
            </p>
          </div>
        </div>

        {/* Source Citation */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
          <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="truncate">Source: {commuteAction.sourceCitation}</span>
        </div>
      </div>
    </div>
  );
};
