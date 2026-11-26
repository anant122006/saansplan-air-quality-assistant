import React from 'react';
import { X, Play, Clock } from 'lucide-react';

interface DemoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerDemo: () => void;
}

export const DemoGuideModal: React.FC<DemoGuideModalProps> = ({
  isOpen,
  onClose,
  onTriggerDemo
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-brand-500/10 text-brand-400 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 id="guide-title" className="text-base font-extrabold text-white">
                60-Second Signature Demo Guide
              </h3>
              <p className="text-xs text-slate-400">Official walkthrough for PromptWars Challenge 06 evaluators.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-300 text-center flex items-center justify-center text-[10px]">1</span>
              <span>The Ghaziabad Winter Smog Scenario</span>
            </div>
            <p className="text-slate-400 pl-7">
              A family in Ghaziabad has a fixed obligation (School Pickup at 14:30) and an evening walk at 18:30 during winter peak smog trap.
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-300 text-center flex items-center justify-center text-[10px]">2</span>
              <span>Fixed Constraint Protection</span>
            </div>
            <p className="text-slate-400 pl-7">
              When School Pickup is marked <strong className="text-amber-300">Time Fixed</strong>, the planner locks 14:30 unconditionally. It will never move or displace this slot.
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-300 text-center flex items-center justify-center text-[10px]">3</span>
              <span>Autonomous Rescheduling of Flexible Walk</span>
            </div>
            <p className="text-slate-400 pl-7">
              The optimizer scans valid 45-minute slots in the allowed window (15:15 to 20:30) avoiding the pickup. It finds that <strong className="text-emerald-300">15:15</strong> has a forecast PM2.5 of ~210 µg/m³ compared to 18:30&apos;s peak of ~395 µg/m³ (a ~185 µg/m³ cleaner window!).
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-300 text-center flex items-center justify-center text-[10px]">4</span>
              <span>Gemini GenAI Explanation & Sourced Hacks</span>
            </div>
            <p className="text-slate-400 pl-7">
              Gemini translates the mathematical trade-offs into plain English or Hinglish, while selecting verified indoor hacks (solar thermal ventilation) and transit alternatives (Namo Bharat RRTS / electric feeder).
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold transition"
          >
            Dismiss
          </button>

          <button
            onClick={() => {
              onClose();
              onTriggerDemo();
            }}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-500 hover:from-brand-500 text-white font-extrabold text-xs shadow-md transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch Ghaziabad Demo Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
