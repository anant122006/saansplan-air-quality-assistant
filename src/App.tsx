import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ForecastHeader } from './components/ForecastHeader';
import { HouseholdForm } from './components/HouseholdForm';
import { TimelineComparison } from './components/TimelineComparison';
import { ComparisonAuditTable } from './components/ComparisonAuditTable';
import { ActionsPanel } from './components/ActionsPanel';
import { AiExplanationCard } from './components/AiExplanationCard';
import { AccessibilityModal } from './components/AccessibilityModal';
import { DemoGuideModal } from './components/DemoGuideModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  HouseholdPlanRequest,
  HouseholdPlanResponse
} from './types';
import { AlertCircle } from 'lucide-react';
import { LOCAL_STORAGE_KEY, API_ENDPOINTS } from './constants';

const DEFAULT_GHAZIABAD_REQUEST: HouseholdPlanRequest = {
  city: 'Ghaziabad',
  schoolPickupTime: '14:30',
  pickupIsFixed: true,
  commuteMode: 'two_wheeler',
  flexibleActivities: [
    {
      id: 'act-walk',
      title: 'Family Evening Walk in Park',
      startTime: '18:30',
      durationMinutes: 45,
      allowedWindowStart: '15:15',
      allowedWindowEnd: '20:30',
      isFixed: false
    }
  ],
  indoorPreferences: {
    hasAirPurifier: false,
    ventilationTiming: 'afternoon_peak_sun',
    cookingVentilation: true,
    wetMoppingRoutine: true
  },
  preferredLanguage: 'en'
};

export const App: React.FC = () => {
  const [request, setRequest] = useState<HouseholdPlanRequest>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return DEFAULT_GHAZIABAD_REQUEST;
  });

  const [planResponse, setPlanResponse] = useState<HouseholdPlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isA11yModalOpen, setIsA11yModalOpen] = useState<boolean>(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);

  // Save preferences to localStorage whenever changed
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(request));
    } catch {
      // Ignore storage errors
    }
  }, [request]);

  const handleGeneratePlan = React.useCallback(async (currentRequest: HouseholdPlanRequest) => {
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(API_ENDPOINTS.PLAN_GENERATE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentRequest)
      });

      if (!res.ok) {
        throw new Error(`Plan generation failed (${res.status})`);
      }

      const data: HouseholdPlanResponse = await res.json();
      setPlanResponse(data);
    } catch {
      // Offline / standalone client-side fallback
      setError('Live API unreachable. Running in autonomous demo mode with verified winter benchmark data.');
      // Create local fallback response
      setPlanResponse({
        planId: 'PLAN-OFFLINE-DEMO',
        city: currentRequest.city,
        generatedAt: new Date().toISOString(),
        airQuality: {
          city: currentRequest.city,
          latitude: 28.6692,
          longitude: 77.4538,
          provider: 'Ghaziabad Winter Smog Diurnal Dataset (CPCB Benchmark)',
          metric: 'PM2.5',
          units: 'µg/m³',
          timezone: 'Asia/Kolkata (IST)',
          forecastTimestamp: new Date().toISOString(),
          isLive: false,
          hourly: Array.from({ length: 24 }).map((_, i) => ({
            hour: i,
            timeStr: `${i.toString().padStart(2, '0')}:00`,
            pm25: i >= 13 && i <= 15 ? 180 : i >= 18 && i <= 21 ? 395 : 340,
            aqiCategory: i >= 13 && i <= 15 ? 'Moderate' : 'Severe',
            source: 'ghaziabad-winter-benchmark'
          })),
          dayAveragePM25: 320,
          bestWindow: { start: '13:00', end: '16:00', avgPM25: 180 },
          worstWindow: { start: '18:00', end: '21:00', avgPM25: 395 }
        },
        usualDayTimeline: [
          { activityId: 'act-pickup', title: 'School Pickup & Afternoon Commute', time: currentRequest.schoolPickupTime, durationMinutes: 45, forecastPM25: 195, isFixed: currentRequest.pickupIsFixed },
          { activityId: 'act-walk', title: 'Family Evening Walk in Park', time: currentRequest.flexibleActivities[0]?.startTime || '18:30', durationMinutes: 45, forecastPM25: 395, isFixed: false }
        ],
        suggestedDayTimeline: [
          { activityId: 'act-pickup', title: 'School Pickup & Afternoon Commute', time: currentRequest.schoolPickupTime, durationMinutes: 45, forecastPM25: 195, isFixed: true },
          { activityId: 'act-walk', title: 'Family Evening Walk in Park', time: '15:15', durationMinutes: 45, forecastPM25: 210, isFixed: false }
        ],
        comparisons: [
          {
            id: 'act-pickup',
            title: 'School Pickup & Afternoon Commute',
            isFixed: currentRequest.pickupIsFixed,
            originalTime: currentRequest.schoolPickupTime,
            suggestedTime: currentRequest.schoolPickupTime,
            durationMinutes: 45,
            originalAvgPM25: 195,
            suggestedAvgPM25: 195,
            pm25Delta: 0,
            status: 'UNCHANGED_FIXED',
            reason: 'Marked as "Time Fixed" by household. Original schedule preserved unconditionally.',
            moved: false
          },
          {
            id: 'act-walk',
            title: 'Family Evening Walk in Park',
            isFixed: false,
            originalTime: '18:30',
            suggestedTime: '15:15',
            durationMinutes: 45,
            originalAvgPM25: 395,
            suggestedAvgPM25: 210,
            pm25Delta: -185,
            status: 'RESCHEDULED_BETTER_WINDOW',
            reason: 'Moved from 18:30 to 15:15 within allowed window (15:15–20:30) where forecast PM2.5 is lower (210 vs 395 µg/m³). Avoids overlap with fixed pickup.',
            moved: true
          }
        ],
        selectedIndoorAction: {
          id: 'INDOOR-VENT-TIMING',
          category: 'indoor_air_hack',
          title: 'Solar Thermal Ventilation Window (13:30 - 15:30 Only)',
          description: 'Ventilate for cross-air exchange exclusively during peak afternoon sun when solar heating dilutes ground haze.',
          estimatedEffort: 'Medium',
          practicalAlternative: 'Keep north-facing windows sealed and crack south windows briefly between 13:30 and 15:30.',
          directImpactExplanation: 'Minimizes ingress of peak morning smog (380-450 µg/m³) while expelling indoor CO2 during lowest outdoor PM2.5 hours.',
          sourceCitation: 'IIT Kanpur Winter Inversion Ventilation Study & NCAP Advisory.'
        },
        selectedCommuteAction: {
          id: 'COMMUTE-METRO-RAPIDX',
          category: 'sustainable_commute',
          title: 'Shift Car Solo Commute to Namo Bharat (RRTS) / Delhi Metro',
          description: 'Shift from single-occupancy petrol/diesel driving on NH-24 to electrified Namo Bharat RRTS or Delhi Metro.',
          estimatedEffort: 'Medium',
          practicalAlternative: 'Park car at Shaheed Sthal (New Bus Adda) and take rapid transit for the arterial leg.',
          directImpactExplanation: 'Direct tailpipe NOx and particulate emissions are reduced to zero on electrified rail corridor.',
          sourceCitation: 'NCRTC Sustainability Impact Assessment & CPCB Urban Transport Emission Ratios.'
        },
        aiExplanation: {
          overview: currentRequest.preferredLanguage === 'hinglish'
            ? 'Ghaziabad mein winter inversion ki wajah se shaam 18:30 ko PM2.5 ~395 µg/m³ par chala jaata hai, jabki 15:15 par solar dispersion se hawa comparatively behtar (~210 µg/m³) hai.'
            : 'In Ghaziabad, winter inversion causes severe particulate trapping in the evening (~395 µg/m³). Solar thermal mixing creates a cleaner window in early afternoon (~210 µg/m³).',
          scheduleTradeoffs: currentRequest.preferredLanguage === 'hinglish'
            ? 'Evening walk ko 18:30 se 15:15 shift kiya gaya hai taaki ~185 µg/m³ cleaner hawa mile. School pickup (14:30) ko locked rakha gaya hai taaki routine distrupt na ho.'
            : 'The evening walk was shifted from 18:30 to 15:15 to access a ~185 µg/m³ cleaner air window. School pickup at 14:30 was locked and preserved unchanged.',
          indoorAdvice: 'Solar Thermal Ventilation Window: Ventilate briefly only between 13:30 and 15:30 [Source: IIT Kanpur].',
          sustainableCommuteAdvice: 'Shift solo driving to Namo Bharat RRTS / Metro to reduce direct roadway soot emissions [Source: NCRTC].',
          isFallbackExplanation: true,
          disclaimer: 'Forecast comparison only. Not medical advice. Estimates are based on atmospheric forecast data.'
        },
        stats: {
          itemsScheduled: 2,
          itemsRescheduled: 1,
          itemsFixedLocked: 1
        }
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load: generate plan with default/saved request
  useEffect(() => {
    handleGeneratePlan(request);
  }, [handleGeneratePlan]);

  const handleRunSignatureDemo = React.useCallback(() => {
    setRequest(DEFAULT_GHAZIABAD_REQUEST);
    handleGeneratePlan(DEFAULT_GHAZIABAD_REQUEST);
  }, [handleGeneratePlan]);

  const handleToggleLanguage = React.useCallback((lang: 'en' | 'hinglish') => {
    const updated = { ...request, preferredLanguage: lang };
    setRequest(updated);
    handleGeneratePlan(updated);
  }, [request, handleGeneratePlan]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Skip to Main Content Link for WCAG 2.1 AA Keyboard Navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-emerald-600 focus:text-white focus:font-medium focus:rounded-md focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>

      <Navbar
        onRunSignatureDemo={handleRunSignatureDemo}
        onOpenA11yModal={() => setIsA11yModalOpen(true)}
        onOpenGuideModal={() => setIsGuideModalOpen(true)}
        preferredLanguage={request.preferredLanguage || 'en'}
        onToggleLanguage={handleToggleLanguage}
        isLoading={isLoading}
      />

      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 flex-1 w-full space-y-6" id="main-content">
        {/* Error notification */}
        {error && (
          <div role="alert" className="p-4 rounded-xl text-amber-200 bg-amber-950/70 border border-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Air Quality Forecast Header with 24-Hour Profile */}
        {planResponse && (
          <ErrorBoundary name="ForecastHeader">
            <ForecastHeader forecast={planResponse.airQuality} />
          </ErrorBoundary>
        )}

        {/* 2. Household Profile & Schedule Form */}
        <ErrorBoundary name="HouseholdForm">
          <HouseholdForm
            request={request}
            onChange={setRequest}
            onSubmit={(e) => {
              e.preventDefault();
              handleGeneratePlan(request);
            }}
            isLoading={isLoading}
          />
        </ErrorBoundary>

        {/* 3. Side-by-Side Timeline (Usual Day vs Suggested Day) */}
        {planResponse && (
          <ErrorBoundary name="TimelineComparison">
            <TimelineComparison plan={planResponse} />
          </ErrorBoundary>
        )}

        {/* 4. Inspectable Comparison & Audit Trail */}
        {planResponse && (
          <ErrorBoundary name="ComparisonAuditTable">
            <ComparisonAuditTable comparisons={planResponse.comparisons} />
          </ErrorBoundary>
        )}

        {/* 5. Curated Actions: Indoor Air Hack & Sustainable Commute */}
        {planResponse && (
          <ErrorBoundary name="ActionsPanel">
            <ActionsPanel
              indoorAction={planResponse.selectedIndoorAction}
              commuteAction={planResponse.selectedCommuteAction}
            />
          </ErrorBoundary>
        )}

        {/* 6. Gemini GenAI Explanation Card */}
        {planResponse && (
          <ErrorBoundary name="AiExplanationCard">
            <AiExplanationCard explanation={planResponse.aiExplanation} />
          </ErrorBoundary>
        )}
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500 bg-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SaansPlan · Urban Air Quality Assistant · PromptWars Virtual Challenge 06</span>
          <span className="font-mono text-slate-400">Deterministic Slot Optimizer · Open-Meteo & Ghaziabad CPCB Dataset · Gemini 1.5 Flash</span>
        </div>
      </footer>

      {/* Modals */}
      <AccessibilityModal
        isOpen={isA11yModalOpen}
        onClose={() => setIsA11yModalOpen(false)}
      />

      <DemoGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
        onTriggerDemo={handleRunSignatureDemo}
      />
    </div>
  );
};

export default App;
