/**
 * @file constants.ts
 * @description Centralised application constants.
 * Eliminates magic numbers and strings scattered across components.
 */

/** localStorage key for persisting household preferences */
export const LOCAL_STORAGE_KEY = 'saansplan_household_prefs_v1' as const;

/** Minimum PM2.5 improvement (µg/m³) required before the optimizer moves a slot */
export const MIN_PM25_IMPROVEMENT_THRESHOLD = 10 as const;

/** Slot search granularity in minutes (15-minute intervals) */
export const SLOT_SEARCH_STEP_MINUTES = 15 as const;

/** School pickup default duration in minutes */
export const SCHOOL_PICKUP_DURATION_MINUTES = 45 as const;

/** Default school pickup window boundaries */
export const SCHOOL_PICKUP_WINDOW = { start: '13:00', end: '17:00' } as const;

/** Ghaziabad winter diurnal: clean air window (solar thermal mixing) */
export const CLEAN_AIR_WINDOW = { start: '13:00', end: '16:00' } as const;

/** Ghaziabad winter diurnal: peak smog window (temperature inversion) */
export const PEAK_SMOG_WINDOW = { start: '05:00', end: '09:00' } as const;

/** PM2.5 threshold (µg/m³) below which air is considered "clean" per CPCB NAQI */
export const PM25_POOR_THRESHOLD = 120 as const;

/** API endpoints */
export const API_ENDPOINTS = {
  PLAN_GENERATE: '/api/plan/generate',
  FORECAST: '/api/forecast',
  DEMO_GHAZIABAD: '/api/demo/ghaziabad',
  HEALTH: '/api/health'
} as const;

/** Rate limiter configuration */
export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000,
  MAX_REQUESTS: 300
} as const;

/** Forecast cache TTL in milliseconds (15 minutes) */
export const FORECAST_CACHE_TTL_MS = 900000;
