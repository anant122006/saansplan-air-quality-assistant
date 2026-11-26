import React from 'react';
import { Wind, Play, Eye, HelpCircle } from 'lucide-react';

interface NavbarProps {
  onRunSignatureDemo: () => void;
  onOpenA11yModal: () => void;
  onOpenGuideModal: () => void;
  preferredLanguage: 'en' | 'hinglish';
  onToggleLanguage: (lang: 'en' | 'hinglish') => void;
  isLoading: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onRunSignatureDemo,
  onOpenA11yModal,
  onOpenGuideModal,
  preferredLanguage,
  onToggleLanguage,
  isLoading
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40 px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Brand & Challenge Title */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-tr from-brand-600 to-emerald-400 rounded-xl shadow-lg shadow-brand-500/20 text-white">
            <Wind className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-black tracking-tight text-white">
                Saans<span className="text-brand-400">Plan</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/20">
                PromptWars Challenge 06
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Urban Air Quality Assistant · Winter Smog Routine Optimizer (Ghaziabad / NCR)
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Language Toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-semibold">
            <button
              onClick={() => onToggleLanguage('en')}
              className={`px-2.5 py-1 rounded-md transition ${
                preferredLanguage === 'en'
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => onToggleLanguage('hinglish')}
              className={`px-2.5 py-1 rounded-md transition ${
                preferredLanguage === 'hinglish'
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Hinglish
            </button>
          </div>

          {/* 60s Demo Guide */}
          <button
            onClick={onOpenGuideModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 text-xs font-semibold transition"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            <span>60s Guide</span>
          </button>

          {/* Accessibility Modal */}
          <button
            onClick={onOpenA11yModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-teal-300 text-xs font-semibold transition"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>WCAG 2.1 AA</span>
          </button>

          {/* Signature 1-Click Demo Button */}
          <button
            onClick={onRunSignatureDemo}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-brand-600 to-emerald-500 hover:from-brand-500 hover:to-emerald-400 text-white font-extrabold text-xs shadow-md shadow-brand-500/20 transition active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>1-Click Ghaziabad Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
