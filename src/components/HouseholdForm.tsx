import React from 'react';
import { HouseholdPlanRequest, CommuteMode } from '../types';
import { Lock, Unlock, Sliders, MapPin, Bike, Sparkles } from 'lucide-react';

interface HouseholdFormProps {
  request: HouseholdPlanRequest;
  onChange: (updated: HouseholdPlanRequest) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export const HouseholdForm: React.FC<HouseholdFormProps> = ({
  request,
  onChange,
  onSubmit,
  isLoading
}) => {
  const handleCityChange = (city: string) => {
    onChange({ ...request, city });
  };

  const handlePickupTimeChange = (schoolPickupTime: string) => {
    onChange({ ...request, schoolPickupTime });
  };

  const handlePickupLockToggle = () => {
    onChange({ ...request, pickupIsFixed: !request.pickupIsFixed });
  };

  const handleCommuteChange = (commuteMode: CommuteMode) => {
    onChange({ ...request, commuteMode });
  };

  const handleWalkTimeChange = (startTime: string) => {
    const updated = [...request.flexibleActivities];
    if (updated[0]) {
      updated[0] = { ...updated[0], startTime };
    }
    onChange({ ...request, flexibleActivities: updated });
  };

  const handleWalkLockToggle = () => {
    const updated = [...request.flexibleActivities];
    if (updated[0]) {
      updated[0] = { ...updated[0], isFixed: !updated[0].isFixed };
    }
    onChange({ ...request, flexibleActivities: updated });
  };

  const walkActivity = request.flexibleActivities[0] || {
    id: 'act-walk',
    title: 'Family Evening Walk in Park',
    startTime: '18:30',
    durationMinutes: 45,
    allowedWindowStart: '15:15',
    allowedWindowEnd: '20:30',
    isFixed: false
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-brand-400" />
            <span>Household Daily Schedule & Profile</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure daily commitments and flexible outdoor windows to avoid smog peaks.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* City & Commute Mode Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* City Selector */}
          <div>
            <label htmlFor="city-select" className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-400" />
              <span>Location / City</span>
            </label>
            <select
              id="city-select"
              value={request.city}
              onChange={(e) => handleCityChange(e.target.value)}
              className="w-full bg-slate-950 border border-slate-750 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:border-brand-500 focus:outline-none transition"
            >
              <option value="Ghaziabad">Ghaziabad (Uttar Pradesh — Winter Inversion Hotspot)</option>
              <option value="Delhi">Delhi (NCT of Delhi — Central)</option>
              <option value="Noida">Noida (Sector 62 / Expressway)</option>
              <option value="Gurugram">Gurugram (Cyber City / Sohna)</option>
              <option value="Faridabad">Faridabad (Industrial Belt)</option>
            </select>
          </div>

          {/* Commute Mode */}
          <div>
            <label htmlFor="commute-select" className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5 text-purple-400" />
              <span>Daily Commute Mode</span>
            </label>
            <select
              id="commute-select"
              value={request.commuteMode}
              onChange={(e) => handleCommuteChange(e.target.value as CommuteMode)}
              className="w-full bg-slate-950 border border-slate-750 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:border-brand-500 focus:outline-none transition"
            >
              <option value="two_wheeler">Open Two-Wheeler (Motorcycle / Scooter)</option>
              <option value="petrol_diesel_car">Single-Occupancy Petrol/Diesel Car</option>
              <option value="metro_transit">Metro / RRTS (Namo Bharat Public Transit)</option>
              <option value="carpool_ev">Carpool / Electric Vehicle (EV)</option>
              <option value="walking_cycling">Active Travel (Walking / Cycling)</option>
            </select>
          </div>
        </div>

        {/* Schedule Inputs: School Pickup (Fixed) & Evening Walk (Flexible) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* School Pickup Event */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">School Pickup Time</span>
              <button
                type="button"
                onClick={handlePickupLockToggle}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                  request.pickupIsFixed
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                    : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                }`}
                aria-pressed={request.pickupIsFixed}
                title="When locked, the planner will never reschedule this event."
              >
                {request.pickupIsFixed ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 text-slate-400" />}
                <span>{request.pickupIsFixed ? 'Time Fixed (Locked)' : 'Flexible'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={request.schoolPickupTime}
                onChange={(e) => handlePickupTimeChange(e.target.value)}
                className="bg-slate-900 border border-slate-750 rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-brand-500 focus:outline-none"
              />
              <span className="text-[11px] text-slate-400">Duration: 45m (Fixed constraint)</span>
            </div>
            <p className="text-[10px] text-slate-400">
              {request.pickupIsFixed
                ? 'School gate closing time cannot be altered. Planner will preserve 14:30 unconditionally.'
                : 'School pickup can be moved if air quality allows.'}
            </p>
          </div>

          {/* Evening Walk (Flexible Event) */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">Family Walk in Park</span>
              <button
                type="button"
                onClick={handleWalkLockToggle}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                  walkActivity.isFixed
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
                }`}
                aria-pressed={walkActivity.isFixed}
              >
                {walkActivity.isFixed ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{walkActivity.isFixed ? 'Time Fixed' : 'Flexible (Allowed: 15:15–20:30)'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={walkActivity.startTime}
                onChange={(e) => handleWalkTimeChange(e.target.value)}
                className="bg-slate-900 border border-slate-750 rounded-lg px-3 py-1.5 text-sm text-white font-mono focus:border-brand-500 focus:outline-none"
              />
              <span className="text-[11px] text-slate-400">Duration: 45m</span>
            </div>
            <p className="text-[10px] text-slate-400">
              Planner will check alternative 45m windows within 15:15 to 20:30 for lowest PM2.5 forecast.
            </p>
          </div>
        </div>

        {/* Indoor Preferences */}
        <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-850 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={request.indoorPreferences.hasAirPurifier}
                onChange={(e) =>
                  onChange({
                    ...request,
                    indoorPreferences: { ...request.indoorPreferences, hasAirPurifier: e.target.checked }
                  })
                }
                className="rounded bg-slate-900 border-slate-700 text-brand-500 focus:ring-brand-400"
              />
              <span className="text-slate-300 font-medium">Have HEPA Air Purifier</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={request.indoorPreferences.wetMoppingRoutine}
                onChange={(e) =>
                  onChange({
                    ...request,
                    indoorPreferences: { ...request.indoorPreferences, wetMoppingRoutine: e.target.checked }
                  })
                }
                className="rounded bg-slate-900 border-slate-700 text-brand-500 focus:ring-brand-400"
              />
              <span className="text-slate-300 font-medium">Daily Damp Mopping Routine</span>
            </label>
          </div>

          <div className="text-[11px] text-slate-400 font-mono">
            Ventilation Window: 13:30–15:30 (Peak Sun)
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-500 hover:from-brand-500 hover:to-emerald-400 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-lg shadow-brand-500/25 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Optimizing Routine...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Optimize Day Routine for Winter Smog</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
