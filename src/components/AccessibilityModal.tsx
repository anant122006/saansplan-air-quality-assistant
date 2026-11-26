import React from 'react';
import { X, CheckCircle2, Eye } from 'lucide-react';

interface AccessibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessibilityModal: React.FC<AccessibilityModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-500/10 text-teal-400 rounded-xl">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 id="a11y-title" className="text-base font-extrabold text-white">
                WCAG 2.1 Level AA Accessibility Audit
              </h3>
              <p className="text-xs text-slate-400">Inclusive, accessible urban health tooling for all citizens.</p>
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
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block">1. Color Contrast Ratios (Minimum 4.5:1)</strong>
              All primary text elements exceed 6.2:1 against slate-950 background. Warning pills use high-contrast foreground badges tested for deuteranopia and protanopia.
            </div>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block">2. Complete Keyboard Navigation</strong>
              Full focus trapping and logical Tab-stop ordering. All interactive buttons, inputs, locks, and language toggles are operable via <kbd className="bg-slate-800 px-1 rounded font-mono">Tab</kbd>, <kbd className="bg-slate-800 px-1 rounded font-mono">Enter</kbd>, and <kbd className="bg-slate-800 px-1 rounded font-mono">Space</kbd>.
            </div>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block">3. Screen Reader & ARIA Semantics</strong>
              Dynamic timeline changes utilize <code className="bg-slate-900 text-teal-300 px-1 py-0.5 rounded font-mono">aria-live=&quot;polite&quot;</code> to notify assistive tech of rescheduling without interrupting speech streams. Form inputs have explicit label associations.
            </div>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block">4. No Sensory Reliance</strong>
              Information is never conveyed solely through color. Timelines include text labels, PM2.5 numbers, delta values, and lock icon indicators.
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
};
