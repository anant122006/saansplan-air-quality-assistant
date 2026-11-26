import { describe, it, expect } from 'vitest';
import { AirQualityService } from '../server/services/airQualityService.js';

describe('AirQualityService — Forecast & Benchmark Provider', () => {
  it('should support Ghaziabad and NCR cities', () => {
    const cities = AirQualityService.getSupportedCities();
    expect(cities).toContain('Ghaziabad');
    expect(cities).toContain('Delhi');
    expect(cities).toContain('Noida');
  });

  it('should classify PM2.5 into NAQI categories accurately', () => {
    expect(AirQualityService.getCategoryForPM25(25)).toBe('Good');
    expect(AirQualityService.getCategoryForPM25(55)).toBe('Moderate');
    expect(AirQualityService.getCategoryForPM25(100)).toBe('Poor');
    expect(AirQualityService.getCategoryForPM25(180)).toBe('Very Poor');
    expect(AirQualityService.getCategoryForPM25(300)).toBe('Severe');
    expect(AirQualityService.getCategoryForPM25(450)).toBe('Hazardous');
  });

  it('should generate 24 hourly readings with documented diurnal pattern for Ghaziabad', async () => {
    const report = await AirQualityService.getForecast('Ghaziabad');

    expect(report.city).toBe('Ghaziabad');
    expect(report.metric).toContain('PM2.5');
    expect(report.units).toBe('µg/m³');
    expect(report.timezone).toContain('Asia/Kolkata');
    expect(report.hourly.length).toBe(24);

    // Verify diurnal temperature inversion: early morning smog peak vs afternoon dispersion
    const morningSmog = report.hourly[6].pm25; // 06:00
    const afternoonClear = report.hourly[14].pm25; // 14:00

    expect(morningSmog).toBeGreaterThan(afternoonClear);
    expect(afternoonClear).toBeLessThanOrEqual(250);
  });

  it('should identify best and worst 3-hour windows', async () => {
    const report = await AirQualityService.getForecast('Ghaziabad');
    expect(report.bestWindow.avgPM25).toBeLessThan(report.worstWindow.avgPM25);
    expect(report.bestWindow.start).toBeDefined();
    expect(report.worstWindow.start).toBeDefined();
  });
});
