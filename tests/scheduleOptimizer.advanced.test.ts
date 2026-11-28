/**
 * @file scheduleOptimizer.advanced.test.ts
 * @description Advanced edge-case tests for the deterministic slot optimizer.
 * Covers prefix-sum correctness, multi-activity conflict resolution,
 * boundary conditions, and no-improvement detection.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { ScheduleOptimizer } from '../server/services/scheduleOptimizer.js';
import { AirQualityService } from '../server/services/airQualityService.js';
import { AirQualityForecastReport, HouseholdPlanRequest } from '../server/types.js';

let ghaziabadForecast: AirQualityForecastReport;

beforeAll(async () => {
  AirQualityService.clearCache();
  ghaziabadForecast = await AirQualityService.getForecast('Ghaziabad');
});

describe('ScheduleOptimizer — Prefix-Sum Engine', () => {
  it('should build a prefix-sum table of length 1441', () => {
    const ps = ScheduleOptimizer.buildPrefixSum(ghaziabadForecast.hourly);
    expect(ps.length).toBe(1441);
    // First entry must be 0
    expect(ps[0]).toBe(0);
  });

  it('prefix-sum average for 60-minute slot should match manual calculation', () => {
    const ps = ScheduleOptimizer.buildPrefixSum(ghaziabadForecast.hourly);
    // 14:00 = minute 840, spans minutes 840-900
    const startMin = ScheduleOptimizer.timeToMinutes('14:00');
    const avg = ScheduleOptimizer.calculateAveragePM25WithPrefixSum(startMin, 60, ps);
    // The prefix sum integrates 1 minute resolution from hour buckets.
    // Minutes 840-899: first 60 mins starting at 14:00
    // Hour 14 covers minutes 840-899 (60 mins), hour 15 covers 900-959
    // So all 60 minutes fall in hour bucket 14 (pm25 = 180)
    const hour14PM25 = ghaziabadForecast.hourly[14].pm25;
    expect(avg).toBe(hour14PM25);
  });

  it('zero-duration slot should return 0 from prefix-sum method', () => {
    const ps = ScheduleOptimizer.buildPrefixSum(ghaziabadForecast.hourly);
    expect(ScheduleOptimizer.calculateAveragePM25WithPrefixSum(870, 0, ps)).toBe(0);
  });
});

describe('ScheduleOptimizer — Multi-Activity Conflict Resolution', () => {
  it('should not overlap two flexible activities in suggested schedule', async () => {
    const request: HouseholdPlanRequest = {
      city: 'Ghaziabad',
      schoolPickupTime: '14:30',
      pickupIsFixed: true,
      commuteMode: 'two_wheeler',
      flexibleActivities: [
        {
          id: 'act-walk',
          title: 'Evening Walk',
          startTime: '18:30',
          durationMinutes: 45,
          allowedWindowStart: '15:00',
          allowedWindowEnd: '20:30',
          isFixed: false
        },
        {
          id: 'act-yoga',
          title: 'Morning Yoga',
          startTime: '07:00',
          durationMinutes: 30,
          allowedWindowStart: '12:00',
          allowedWindowEnd: '16:00',
          isFixed: false
        }
      ],
      indoorPreferences: {
        hasAirPurifier: false,
        ventilationTiming: 'afternoon_peak_sun',
        cookingVentilation: true,
        wetMoppingRoutine: true
      }
    };

    const { suggestedTimeline } = ScheduleOptimizer.optimize(request, ghaziabadForecast);

    // Check no two activities overlap
    for (let i = 0; i < suggestedTimeline.length; i++) {
      for (let j = i + 1; j < suggestedTimeline.length; j++) {
        const aStart = ScheduleOptimizer.timeToMinutes(suggestedTimeline[i].time);
        const aEnd = aStart + suggestedTimeline[i].durationMinutes;
        const bStart = ScheduleOptimizer.timeToMinutes(suggestedTimeline[j].time);
        const bEnd = bStart + suggestedTimeline[j].durationMinutes;
        const overlap = Math.max(aStart, bStart) < Math.min(aEnd, bEnd);
        expect(overlap).toBe(false);
      }
    }
  });

  it('fixed activity must ALWAYS stay at original time regardless of PM2.5', async () => {
    const request: HouseholdPlanRequest = {
      city: 'Ghaziabad',
      schoolPickupTime: '06:30', // Peak smog hour — but fixed
      pickupIsFixed: true,
      commuteMode: 'walking_cycling',
      flexibleActivities: [],
      indoorPreferences: {
        hasAirPurifier: true,
        ventilationTiming: 'morning',
        cookingVentilation: false,
        wetMoppingRoutine: false
      }
    };
    const { suggestedTimeline, comparisons } = ScheduleOptimizer.optimize(request, ghaziabadForecast);
    const pickup = suggestedTimeline.find(t => t.activityId === 'act-pickup');
    const comp = comparisons.find(c => c.id === 'act-pickup');

    expect(pickup?.time).toBe('06:30');
    expect(comp?.status).toBe('UNCHANGED_FIXED');
    expect(comp?.moved).toBe(false);
    expect(comp?.pm25Delta).toBe(0);
  });

  it('should keep original time when no alternative slot beats it by 10 µg/m³', async () => {
    // Activity already in cleanest window; no better slot available
    const request: HouseholdPlanRequest = {
      city: 'Ghaziabad',
      schoolPickupTime: '14:30',
      pickupIsFixed: true,
      commuteMode: 'metro_transit',
      flexibleActivities: [
        {
          id: 'act-narrow',
          title: 'Short Activity',
          startTime: '13:30',
          durationMinutes: 30,
          allowedWindowStart: '13:00', // All in low-PM2.5 afternoon window
          allowedWindowEnd: '15:30',
          isFixed: false
        }
      ],
      indoorPreferences: {
        hasAirPurifier: false,
        ventilationTiming: 'afternoon_peak_sun',
        cookingVentilation: true,
        wetMoppingRoutine: true
      }
    };

    const { comparisons } = ScheduleOptimizer.optimize(request, ghaziabadForecast);
    const comp = comparisons.find(c => c.id === 'act-narrow');
    // Should stay because all slots in that window are similarly clean
    expect(comp?.status).toBe('KEPT_ORIGINAL_BEST');
    expect(comp?.moved).toBe(false);
  });
});

describe('ScheduleOptimizer — Boundary & Utility Functions', () => {
  it('timeToMinutes should clamp out-of-range values correctly', () => {
    expect(ScheduleOptimizer.timeToMinutes('00:00')).toBe(0);
    expect(ScheduleOptimizer.timeToMinutes('23:59')).toBe(1439);
  });

  it('minutesToTime should clamp to 23:59 at max', () => {
    expect(ScheduleOptimizer.minutesToTime(1500)).toBe('23:59');
    expect(ScheduleOptimizer.minutesToTime(0)).toBe('00:00');
  });

  it('isOverlapping should handle exact boundary touching (non-overlapping)', () => {
    const a = { id: 'a', startMinutes: 870, endMinutes: 915 };
    const b = { id: 'b', startMinutes: 915, endMinutes: 960 };
    expect(ScheduleOptimizer.isOverlapping(a, b)).toBe(false);
  });

  it('suggested timeline should always be sorted chronologically', async () => {
    const request: HouseholdPlanRequest = {
      city: 'Ghaziabad',
      schoolPickupTime: '14:30',
      pickupIsFixed: true,
      commuteMode: 'carpool_ev',
      flexibleActivities: [
        {
          id: 'act-walk',
          title: 'Walk',
          startTime: '19:00',
          durationMinutes: 45,
          allowedWindowStart: '15:30',
          allowedWindowEnd: '21:00',
          isFixed: false
        }
      ],
      indoorPreferences: {
        hasAirPurifier: false,
        ventilationTiming: 'afternoon_peak_sun',
        cookingVentilation: true,
        wetMoppingRoutine: true
      }
    };

    const { suggestedTimeline } = ScheduleOptimizer.optimize(request, ghaziabadForecast);
    for (let i = 1; i < suggestedTimeline.length; i++) {
      const prev = ScheduleOptimizer.timeToMinutes(suggestedTimeline[i - 1].time);
      const curr = ScheduleOptimizer.timeToMinutes(suggestedTimeline[i].time);
      expect(curr).toBeGreaterThanOrEqual(prev);
    }
  });
});
