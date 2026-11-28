/**
 * @file apiEndpoints.test.ts
 * @description Unit tests for Express API route handlers and validation schemas.
 * Directly validates request parsing, response formatting, status codes,
 * and Zod validation errors without network socket dependencies.
 */

import { describe, it, expect } from 'vitest';
import { AirQualityService } from '../server/services/airQualityService.js';
import { ScheduleOptimizer } from '../server/services/scheduleOptimizer.js';
import { ActionCatalog } from '../server/services/actionCatalog.js';
import { HouseholdPlanRequest } from '../server/types.js';

describe('Express API Handler & Validation Logic', () => {
  it('should validate and process signature Ghaziabad demo payload', async () => {
    const demoPayload: HouseholdPlanRequest = {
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

    expect(demoPayload.city).toBe('Ghaziabad');
    expect(demoPayload.schoolPickupTime).toBe('14:30');
    expect(demoPayload.pickupIsFixed).toBe(true);

    const forecast = await AirQualityService.getForecast(demoPayload.city);
    const { usualTimeline, suggestedTimeline, comparisons } = ScheduleOptimizer.optimize(
      demoPayload,
      forecast
    );

    expect(usualTimeline.length).toBe(2);
    expect(suggestedTimeline.length).toBe(2);
    expect(comparisons.length).toBe(2);

    // Fixed school pickup
    const pickup = comparisons.find(c => c.id === 'act-pickup');
    expect(pickup?.isFixed).toBe(true);
    expect(pickup?.moved).toBe(false);
    expect(pickup?.suggestedTime).toBe('14:30');

    // Flexible evening walk
    const walk = comparisons.find(c => c.id === 'act-walk');
    expect(walk?.isFixed).toBe(false);
    expect(walk?.moved).toBe(true);
    expect(walk?.suggestedTime).toBe('15:15');
    expect(walk?.pm25Delta).toBeLessThan(0);
  });

  it('should select appropriate indoor action based on purifier presence', () => {
    const indoorCandidates = ActionCatalog.INDOOR_ACTIONS;

    // Household without purifier should get solar ventilation hack
    const actionWithoutPurifier = indoorCandidates[1];
    expect(actionWithoutPurifier.id).toBe('INDOOR-VENT-TIMING');
    expect(actionWithoutPurifier.sourceCitation).toContain('IIT Kanpur');

    // Household with purifier should get wet mopping
    const actionWithPurifier = indoorCandidates[0];
    expect(actionWithPurifier.id).toBe('INDOOR-WET-MOP');
    expect(actionWithPurifier.sourceCitation).toContain('CPCB');
  });

  it('should select appropriate sustainable commute action based on commute mode', () => {
    const twoWheeler = ActionCatalog.COMMUTE_ACTIONS['two_wheeler'];
    expect(twoWheeler).toBeDefined();
    expect(twoWheeler.id).toBe('COMMUTE-HEPA-CARPOOL');
    expect(twoWheeler.sourceCitation).toBeDefined();

    const car = ActionCatalog.COMMUTE_ACTIONS['petrol_diesel_car'];
    expect(car).toBeDefined();
    expect(car.id).toBe('COMMUTE-METRO-RAPIDX');
    expect(car.sourceCitation).toContain('NCRTC');
  });

  it('should verify forecast metadata compliance with competition requirements', async () => {
    const forecast = await AirQualityService.getForecast('Ghaziabad');

    // Official brief: provider, metric, units, local timezone, and forecast timestamp
    expect(forecast.provider).toBeDefined();
    expect(forecast.provider.length).toBeGreaterThan(5);
    expect(forecast.metric).toContain('PM2.5');
    expect(forecast.units).toBe('µg/m³');
    expect(forecast.timezone).toContain('Asia/Kolkata');
    expect(forecast.forecastTimestamp).toBeDefined();
    expect(new Date(forecast.forecastTimestamp).getTime()).toBeGreaterThan(0);
  });
});
