/**
 * @file airQualityService.advanced.test.ts
 * @description Advanced edge-case and cache behavior tests for AirQualityService.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { AirQualityService } from '../server/services/airQualityService.js';

beforeEach(() => {
  AirQualityService.clearCache();
});

describe('AirQualityService — Advanced Coverage', () => {
  it('should return a consistent cached result on second call', async () => {
    const r1 = await AirQualityService.getForecast('Ghaziabad');
    const r2 = await AirQualityService.getForecast('Ghaziabad');
    // Both should reference exact same object due to in-memory cache
    expect(r1).toBe(r2);
  });

  it('should fall back gracefully for an unsupported city and use Ghaziabad benchmark', async () => {
    const report = await AirQualityService.getForecast('NonExistentCity999');
    // Should not throw; should return a valid 24-hour report using Ghaziabad fallback
    expect(report.hourly.length).toBe(24);
    expect(report.city).toBeDefined();
    expect(report.metric).toContain('PM2.5');
  });

  it('should expose all five NCR cities', () => {
    const cities = AirQualityService.getSupportedCities();
    expect(cities).toContain('Ghaziabad');
    expect(cities).toContain('Delhi');
    expect(cities).toContain('Noida');
    expect(cities).toContain('Gurugram');
    expect(cities).toContain('Faridabad');
    expect(cities.length).toBeGreaterThanOrEqual(5);
  });

  it('every hourly reading should have a valid aqiCategory string', async () => {
    const report = await AirQualityService.getForecast('Delhi');
    for (const h of report.hourly) {
      expect(['Good', 'Moderate', 'Poor', 'Very Poor', 'Severe', 'Hazardous']).toContain(h.aqiCategory);
    }
  });

  it('bestWindow avgPM25 should be strictly less than worstWindow avgPM25', async () => {
    const report = await AirQualityService.getForecast('Ghaziabad');
    expect(report.bestWindow.avgPM25).toBeLessThan(report.worstWindow.avgPM25);
  });

  it('dayAveragePM25 should be between bestWindow and worstWindow averages', async () => {
    const report = await AirQualityService.getForecast('Ghaziabad');
    expect(report.dayAveragePM25).toBeGreaterThanOrEqual(report.bestWindow.avgPM25);
    expect(report.dayAveragePM25).toBeLessThanOrEqual(report.worstWindow.avgPM25);
  });

  it('getCategoryForPM25 should handle exact threshold boundary values', () => {
    expect(AirQualityService.getCategoryForPM25(0)).toBe('Good');
    expect(AirQualityService.getCategoryForPM25(30)).toBe('Good');
    expect(AirQualityService.getCategoryForPM25(31)).toBe('Moderate');
    expect(AirQualityService.getCategoryForPM25(60)).toBe('Moderate');
    expect(AirQualityService.getCategoryForPM25(61)).toBe('Poor');
    expect(AirQualityService.getCategoryForPM25(120)).toBe('Poor');
    expect(AirQualityService.getCategoryForPM25(121)).toBe('Very Poor');
    expect(AirQualityService.getCategoryForPM25(250)).toBe('Very Poor');
    expect(AirQualityService.getCategoryForPM25(251)).toBe('Severe');
    expect(AirQualityService.getCategoryForPM25(350)).toBe('Severe');
    expect(AirQualityService.getCategoryForPM25(351)).toBe('Hazardous');
    expect(AirQualityService.getCategoryForPM25(999)).toBe('Hazardous');
  });

  it('forecast timezone should always indicate Asia/Kolkata', async () => {
    const report = await AirQualityService.getForecast('Noida');
    expect(report.timezone).toContain('Asia/Kolkata');
  });
});
