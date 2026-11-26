/**
 * @file scheduleOptimizer.ts
 * @description Deterministic Winter Smog Routine & Slot Optimizer.
 * Evaluates candidate slots of equal duration within allowed windows.
 * Strictly respects fixed time locks, prevents overlaps, and optimizes for lowest average PM2.5.
 */

import {
  AirQualityForecastReport,
  ActivityComparison,
  HouseholdPlanRequest,
  HourlyAirQuality
} from '../types.js';

export interface TimeInterval {
  startMinutes: number;
  endMinutes: number;
  id: string;
}

export class ScheduleOptimizer {
  public static timeToMinutes(timeStr: string): number {
    const parts = timeStr.trim().split(':');
    const hours = parseInt(parts[0], 10) || 0;
    const mins = parseInt(parts[1], 10) || 0;
    return hours * 60 + mins;
  }

  public static minutesToTime(totalMinutes: number): string {
    const normalized = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
    const hours = Math.floor(normalized / 60);
    const mins = normalized % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  /**
   * Calculates the weighted average PM2.5 for a specific time slot across hourly forecast data.
   */
  public static calculateAveragePM25(
    timeStr: string,
    durationMinutes: number,
    hourly: HourlyAirQuality[]
  ): number | null {
    if (!hourly || hourly.length === 0) return null;

    const startMin = this.timeToMinutes(timeStr);
    const endMin = startMin + durationMinutes;

    let totalWeightedPM25 = 0;
    let totalMinutesCounted = 0;

    for (let m = startMin; m < endMin; m += 15) {
      const currentHour = Math.min(23, Math.floor(m / 60));
      const reading = hourly[currentHour];
      if (!reading || typeof reading.pm25 !== 'number') {
        return null; // Incomplete readings
      }
      totalWeightedPM25 += reading.pm25 * 15;
      totalMinutesCounted += 15;
    }

    if (totalMinutesCounted === 0) return null;
    return Math.round(totalWeightedPM25 / totalMinutesCounted);
  }

  /**
   * Checks if two time intervals overlap (strictly non-inclusive boundary touch is allowed).
   */
  public static isOverlapping(a: TimeInterval, b: TimeInterval): boolean {
    return Math.max(a.startMinutes, b.startMinutes) < Math.min(a.endMinutes, b.endMinutes);
  }

  /**
   * Core deterministic schedule optimizer.
   * Compares valid alternative slots of identical duration within allowed windows.
   */
  public static optimize(
    request: HouseholdPlanRequest,
    forecast: AirQualityForecastReport
  ): {
    usualTimeline: Array<{ activityId: string; title: string; time: string; durationMinutes: number; forecastPM25: number | null; isFixed: boolean }>;
    suggestedTimeline: Array<{ activityId: string; title: string; time: string; durationMinutes: number; forecastPM25: number | null; isFixed: boolean }>;
    comparisons: ActivityComparison[];
  } {
    const hourly = forecast.hourly;

    // 1. Compile all activities requested
    const allItems: Array<{
      id: string;
      title: string;
      originalTime: string;
      durationMinutes: number;
      isFixed: boolean;
      windowStart: string;
      windowEnd: string;
    }> = [];

    // Add school pickup
    allItems.push({
      id: 'act-pickup',
      title: 'School Pickup & Afternoon Commute',
      originalTime: request.schoolPickupTime || '14:30',
      durationMinutes: 45,
      isFixed: Boolean(request.pickupIsFixed),
      windowStart: '13:00',
      windowEnd: '17:00'
    });

    // Add user flexible activities
    if (Array.isArray(request.flexibleActivities)) {
      request.flexibleActivities.forEach(act => {
        allItems.push({
          id: act.id,
          title: act.title,
          originalTime: act.startTime,
          durationMinutes: act.durationMinutes || 45,
          isFixed: Boolean(act.isFixed),
          windowStart: act.allowedWindowStart || '06:00',
          windowEnd: act.allowedWindowEnd || '21:00'
        });
      })
    }

    // 2. Track committed intervals in suggested schedule
    const committedIntervals: TimeInterval[] = [];

    // First, commit all fixed activities exactly at their original times
    allItems
      .filter(item => item.isFixed)
      .forEach(item => {
        const start = this.timeToMinutes(item.originalTime);
        committedIntervals.push({
          id: item.id,
          startMinutes: start,
          endMinutes: start + item.durationMinutes
        });
      });

    const comparisons: ActivityComparison[] = [];
    const usualTimeline: Array<{ activityId: string; title: string; time: string; durationMinutes: number; forecastPM25: number | null; isFixed: boolean }> = [];
    const suggestedTimeline: Array<{ activityId: string; title: string; time: string; durationMinutes: number; forecastPM25: number | null; isFixed: boolean }> = [];

    // 3. Process each activity
    for (const item of allItems) {
      const originalStart = this.timeToMinutes(item.originalTime);
      const originalPM25 = this.calculateAveragePM25(item.originalTime, item.durationMinutes, hourly);

      usualTimeline.push({
        activityId: item.id,
        title: item.title,
        time: item.originalTime,
        durationMinutes: item.durationMinutes,
        forecastPM25: originalPM25,
        isFixed: item.isFixed
      });

      // CASE A: Activity is marked as Time Fixed
      if (item.isFixed) {
        comparisons.push({
          id: item.id,
          title: item.title,
          isFixed: true,
          originalTime: item.originalTime,
          suggestedTime: item.originalTime,
          durationMinutes: item.durationMinutes,
          originalAvgPM25: originalPM25,
          suggestedAvgPM25: originalPM25,
          pm25Delta: 0,
          status: 'UNCHANGED_FIXED',
          reason: 'Marked as "Time Fixed" by household. Original schedule preserved unconditionally.',
          moved: false
        });

        suggestedTimeline.push({
          activityId: item.id,
          title: item.title,
          time: item.originalTime,
          durationMinutes: item.durationMinutes,
          forecastPM25: originalPM25,
          isFixed: true
        });
        continue;
      }

      // CASE B: Activity is flexible — search candidate slots within allowed window
      const windowStartMin = this.timeToMinutes(item.windowStart);
      const windowEndMin = this.timeToMinutes(item.windowEnd);

      let bestSlotMinutes = originalStart;
      let lowestPM25 = originalPM25 !== null ? originalPM25 : Infinity;
      let slotFoundWithLowerPM25 = false;

      // Step through candidate slots in 15-minute intervals
      for (let candStart = windowStartMin; candStart <= windowEndMin - item.durationMinutes; candStart += 15) {
        const candidateInterval: TimeInterval = {
          id: item.id,
          startMinutes: candStart,
          endMinutes: candStart + item.durationMinutes
        };

        // Must not overlap with any committed interval
        const hasOverlap = committedIntervals.some(ci => this.isOverlapping(ci, candidateInterval));
        if (hasOverlap) continue;

        const candPM25 = this.calculateAveragePM25(
          this.minutesToTime(candStart),
          item.durationMinutes,
          hourly
        );

        if (candPM25 === null) continue;

        // Require at least a 10 µg/m³ improvement to avoid trivial shuffling
        if (candPM25 < lowestPM25 - 10) {
          lowestPM25 = candPM25;
          bestSlotMinutes = candStart;
          slotFoundWithLowerPM25 = true;
        }
      }

      // Commit the chosen slot
      committedIntervals.push({
        id: item.id,
        startMinutes: bestSlotMinutes,
        endMinutes: bestSlotMinutes + item.durationMinutes
      });

      const suggestedTimeStr = this.minutesToTime(bestSlotMinutes);
      const suggestedPM25 = this.calculateAveragePM25(suggestedTimeStr, item.durationMinutes, hourly);
      const delta = (originalPM25 !== null && suggestedPM25 !== null) ? suggestedPM25 - originalPM25 : null;

      if (slotFoundWithLowerPM25 && bestSlotMinutes !== originalStart) {
        comparisons.push({
          id: item.id,
          title: item.title,
          isFixed: false,
          originalTime: item.originalTime,
          suggestedTime: suggestedTimeStr,
          durationMinutes: item.durationMinutes,
          originalAvgPM25: originalPM25,
          suggestedAvgPM25: suggestedPM25,
          pm25Delta: delta,
          status: 'RESCHEDULED_BETTER_WINDOW',
          reason: `Moved from ${item.originalTime} to ${suggestedTimeStr} within allowed window (${item.windowStart}–${item.windowEnd}) where forecast PM2.5 is lower (${suggestedPM25} µg/m³ vs ${originalPM25} µg/m³). Avoids overlap with fixed pickup.`,
          moved: true
        });
      } else {
        comparisons.push({
          id: item.id,
          title: item.title,
          isFixed: false,
          originalTime: item.originalTime,
          suggestedTime: item.originalTime,
          durationMinutes: item.durationMinutes,
          originalAvgPM25: originalPM25,
          suggestedAvgPM25: originalPM25,
          pm25Delta: 0,
          status: 'KEPT_ORIGINAL_BEST',
          reason: 'Original time slot already offers the lowest forecast PM2.5 or no conflict-free alternative with lower PM2.5 was found.',
          moved: false
        });
      }

      suggestedTimeline.push({
        activityId: item.id,
        title: item.title,
        time: suggestedTimeStr,
        durationMinutes: item.durationMinutes,
        forecastPM25: suggestedPM25,
        isFixed: false
      });
    }

    // Sort timelines chronologically
    usualTimeline.sort((a, b) => this.timeToMinutes(a.time) - this.timeToMinutes(b.time));
    suggestedTimeline.sort((a, b) => this.timeToMinutes(a.time) - this.timeToMinutes(b.time));

    return {
      usualTimeline,
      suggestedTimeline,
      comparisons
    };
  }
}
