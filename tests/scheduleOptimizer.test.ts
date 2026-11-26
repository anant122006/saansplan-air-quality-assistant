import { describe, it, expect } from 'vitest';
import { ScheduleOptimizer } from '../server/services/scheduleOptimizer.js';
import { AirQualityService } from '../server/services/airQualityService.js';
import { HouseholdPlanRequest } from '../server/types.js';

describe('ScheduleOptimizer — Deterministic Winter Routine Optimization', () => {
  it('should accurately convert time strings to minutes and back', () => {
    expect(ScheduleOptimizer.timeToMinutes('00:00')).toBe(0);
    expect(ScheduleOptimizer.timeToMinutes('14:30')).toBe(870);
    expect(ScheduleOptimizer.timeToMinutes('18:45')).toBe(1125);

    expect(ScheduleOptimizer.minutesToTime(870)).toBe('14:30');
    expect(ScheduleOptimizer.minutesToTime(1125)).toBe('18:45');
  });

  it('should detect interval overlaps correctly', () => {
    const a = { id: 'a', startMinutes: 870, endMinutes: 915 }; // 14:30 - 15:15
    const b = { id: 'b', startMinutes: 900, endMinutes: 945 }; // 15:00 - 15:45 (overlaps)
    const c = { id: 'c', startMinutes: 915, endMinutes: 960 }; // 15:15 - 16:00 (touches border, non-overlapping)

    expect(ScheduleOptimizer.isOverlapping(a, b)).toBe(true);
    expect(ScheduleOptimizer.isOverlapping(a, c)).toBe(false);
  });

  it('should NEVER reschedule an activity marked as Time Fixed', async () => {
    const forecast = await AirQualityService.getForecast('Ghaziabad');
    const request: HouseholdPlanRequest = {
      city: 'Ghaziabad',
      schoolPickupTime: '14:30',
      pickupIsFixed: true, // Fixed constraint!
      commuteMode: 'two_wheeler',
      flexibleActivities: [],
      indoorPreferences: {
        hasAirPurifier: false,
        ventilationTiming: 'afternoon_peak_sun',
        cookingVentilation: true,
        wetMoppingRoutine: true
      }
    };

    const { suggestedTimeline, comparisons } = ScheduleOptimizer.optimize(request, forecast);
    const pickup = suggestedTimeline.find(t => t.activityId === 'act-pickup');
    const comparison = comparisons.find(c => c.id === 'act-pickup');

    expect(pickup?.time).toBe('14:30');
    expect(pickup?.isFixed).toBe(true);
    expect(comparison?.status).toBe('UNCHANGED_FIXED');
    expect(comparison?.moved).toBe(false);
  });

  it('should shift flexible evening walk from peak smog window (18:30) to cleaner afternoon window (15:15) without overlapping fixed pickup', async () => {
    const forecast = await AirQualityService.getForecast('Ghaziabad');
    const request: HouseholdPlanRequest = {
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
      }
    };

    const { suggestedTimeline, comparisons } = ScheduleOptimizer.optimize(request, forecast);
    const walk = suggestedTimeline.find(t => t.activityId === 'act-walk');
    const walkComp = comparisons.find(c => c.id === 'act-walk');

    // Should move to cleaner afternoon slot
    expect(walk?.time).toBe('15:15');
    expect(walkComp?.moved).toBe(true);
    expect(walkComp?.status).toBe('RESCHEDULED_BETTER_WINDOW');
    expect(walkComp?.suggestedAvgPM25).toBeLessThan(walkComp?.originalAvgPM25!);
    expect(walkComp?.pm25Delta).toBeLessThan(0);
  });

  it('should preserve original duration and never change slot length', async () => {
    const forecast = await AirQualityService.getForecast('Ghaziabad');
    const request: HouseholdPlanRequest = {
      city: 'Ghaziabad',
      schoolPickupTime: '14:30',
      pickupIsFixed: true,
      commuteMode: 'two_wheeler',
      flexibleActivities: [
        {
          id: 'act-jog',
          title: 'Neighborhood Jog',
          startTime: '06:30',
          durationMinutes: 60,
          allowedWindowStart: '06:00',
          allowedWindowEnd: '12:00',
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

    const { suggestedTimeline } = ScheduleOptimizer.optimize(request, forecast);
    const jog = suggestedTimeline.find(t => t.activityId === 'act-jog');
    expect(jog?.durationMinutes).toBe(60);
  });
});
