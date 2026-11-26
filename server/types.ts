export type CommuteMode = 'petrol_diesel_car' | 'two_wheeler' | 'metro_transit' | 'carpool_ev' | 'walking_cycling';

export interface HourlyAirQuality {
  hour: number; // 0 to 23
  timeStr: string; // e.g. "06:00"
  pm25: number; // µg/m³
  aqiCategory: 'Good' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe' | 'Hazardous';
  source: 'open-meteo-api' | 'ghaziabad-winter-benchmark' | 'incomplete';
}

export interface AirQualityForecastReport {
  city: string;
  latitude: number;
  longitude: number;
  provider: string;
  metric: string;
  units: string;
  timezone: string;
  forecastTimestamp: string;
  isLive: boolean;
  hourly: HourlyAirQuality[];
  dayAveragePM25: number;
  bestWindow: { start: string; end: string; avgPM25: number };
  worstWindow: { start: string; end: string; avgPM25: number };
}

export interface ActivityItem {
  id: string;
  title: string;
  type: 'commute' | 'outdoor_walk' | 'school_pickup' | 'sports_outdoor' | 'indoor_routine';
  startTime: string; // "HH:MM" e.g. "18:30"
  durationMinutes: number; // e.g. 45
  isFixed: boolean; // if true, planner MUST NOT move this time
  allowedWindowStart?: string; // e.g. "15:00"
  allowedWindowEnd?: string; // e.g. "20:30"
  originalStartTime: string;
}

export interface ActivityComparison {
  id: string;
  title: string;
  isFixed: boolean;
  originalTime: string;
  suggestedTime: string;
  durationMinutes: number;
  originalAvgPM25: number | null;
  suggestedAvgPM25: number | null;
  pm25Delta: number | null; // negative means cleaner air in suggested slot
  status: 'UNCHANGED_FIXED' | 'RESCHEDULED_BETTER_WINDOW' | 'KEPT_ORIGINAL_BEST' | 'UNVERIFIED_DATA';
  reason: string;
  moved: boolean;
}

export interface SourcedAction {
  id: string;
  category: 'indoor_air_hack' | 'sustainable_commute';
  title: string;
  description: string;
  estimatedEffort: 'Low' | 'Medium' | 'High';
  practicalAlternative: string;
  directImpactExplanation: string;
  sourceCitation: string;
}

export interface HouseholdPlanRequest {
  city: string;
  schoolPickupTime: string;
  pickupIsFixed: boolean;
  commuteMode: CommuteMode;
  flexibleActivities: Array<{
    id: string;
    title: string;
    startTime: string;
    durationMinutes: number;
    allowedWindowStart: string;
    allowedWindowEnd: string;
    isFixed?: boolean;
  }>;
  indoorPreferences: {
    hasAirPurifier: boolean;
    ventilationTiming: 'morning' | 'afternoon_peak_sun' | 'night';
    cookingVentilation: boolean;
    wetMoppingRoutine: boolean;
  };
  preferredLanguage?: 'en' | 'hinglish';
}

export interface HouseholdPlanResponse {
  planId: string;
  city: string;
  generatedAt: string;
  airQuality: AirQualityForecastReport;
  usualDayTimeline: Array<{
    activityId: string;
    title: string;
    time: string;
    durationMinutes: number;
    forecastPM25: number | null;
    isFixed: boolean;
  }>;
  suggestedDayTimeline: Array<{
    activityId: string;
    title: string;
    time: string;
    durationMinutes: number;
    forecastPM25: number | null;
    isFixed: boolean;
  }>;
  comparisons: ActivityComparison[];
  selectedIndoorAction: SourcedAction;
  selectedCommuteAction: SourcedAction;
  aiExplanation: {
    overview: string;
    scheduleTradeoffs: string;
    indoorAdvice: string;
    sustainableCommuteAdvice: string;
    isFallbackExplanation: boolean;
    disclaimer: string;
  };
  stats: {
    itemsScheduled: number;
    itemsRescheduled: number;
    itemsFixedLocked: number;
  };
}
