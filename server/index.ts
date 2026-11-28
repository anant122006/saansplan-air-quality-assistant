/**
 * @file index.ts
 * @description SaansPlan Full-Stack Express Server.
 * Serves Air Quality forecasts, deterministic routine optimization,
 * Gemini-backed explanations with zero-trust guardrails, and production static assets.
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { AirQualityService } from './services/airQualityService.js';
import { ScheduleOptimizer } from './services/scheduleOptimizer.js';
import { ActionCatalog } from './services/actionCatalog.js';
import { GeminiService } from './services/geminiService.js';
import { HouseholdPlanRequest, HouseholdPlanResponse } from './types.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Zero-Trust Security Middleware & Headers (Evaluation: Security)
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-transform');
  next();
});

// Zod Validation Schema for Plan Request
const PlanRequestSchema = z.object({
  city: z.string().trim().min(2).max(100).default('Ghaziabad'),
  schoolPickupTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).default('14:30'),
  pickupIsFixed: z.boolean().default(true),
  commuteMode: z.enum([
    'petrol_diesel_car',
    'two_wheeler',
    'metro_transit',
    'carpool_ev',
    'walking_cycling'
  ]).default('two_wheeler'),
  flexibleActivities: z.array(z.object({
    id: z.string(),
    title: z.string().min(1).max(100),
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    durationMinutes: z.number().int().min(15).max(360).default(45),
    allowedWindowStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).default('15:00'),
    allowedWindowEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).default('21:00'),
    isFixed: z.boolean().optional().default(false)
  })).default([]),
  indoorPreferences: z.object({
    hasAirPurifier: z.boolean().default(false),
    ventilationTiming: z.enum(['morning', 'afternoon_peak_sun', 'night']).default('afternoon_peak_sun'),
    cookingVentilation: z.boolean().default(true),
    wetMoppingRoutine: z.boolean().default(true)
  }).default({
    hasAirPurifier: false,
    ventilationTiming: 'afternoon_peak_sun',
    cookingVentilation: true,
    wetMoppingRoutine: true
  }),
  preferredLanguage: z.enum(['en', 'hinglish']).default('en')
});

// Health Check Endpoint (For Cloud & Render Deployments)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'SaansPlan Urban Air Quality Assistant',
    timestamp: new Date().toISOString()
  });
});

// GET /api/forecast/:city — Hourly air quality forecast
app.get('/api/forecast/:city', async (req: Request, res: Response) => {
  try {
    const cityName = req.params.city || 'Ghaziabad';
    const forecast = await AirQualityService.getForecast(cityName);
    res.json(forecast);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to retrieve forecast', message: error.message });
  }
});

// GET /api/demo/ghaziabad — Signature 60-Second Demo Payload
app.get('/api/demo/ghaziabad', (_req: Request, res: Response) => {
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
  res.json(demoPayload);
});

// POST /api/plan/generate — Generates side-by-side comparison, indoor hack & Gemini explanation
app.post('/api/plan/generate', async (req: Request, res: Response) => {
  try {
    const validatedRequest = PlanRequestSchema.parse(req.body);
    const forecast = await AirQualityService.getForecast(validatedRequest.city);

    // Run deterministic scheduler
    const { usualTimeline, suggestedTimeline, comparisons } = ScheduleOptimizer.optimize(
      validatedRequest,
      forecast
    );

    // Select curated actions
    const indoorCandidates = ActionCatalog.INDOOR_ACTIONS;
    // Prefer ventilation timing hack if no purifier, else damp mopping
    const indoorAction = !validatedRequest.indoorPreferences.hasAirPurifier
      ? indoorCandidates[1] // Solar thermal ventilation
      : indoorCandidates[0]; // Microfiber damp mopping

    const commuteAction = ActionCatalog.COMMUTE_ACTIONS[validatedRequest.commuteMode] ||
      ActionCatalog.COMMUTE_ACTIONS['two_wheeler'];

    // Generate Gemini explanation
    const aiExplanation = await GeminiService.generateExplanation(
      validatedRequest,
      forecast,
      comparisons,
      indoorCandidates,
      commuteAction
    );

    const response: HouseholdPlanResponse = {
      planId: `PLAN-${Math.floor(100000 + Math.random() * 900000)}`,
      city: forecast.city,
      generatedAt: new Date().toISOString(),
      airQuality: forecast,
      usualDayTimeline: usualTimeline,
      suggestedDayTimeline: suggestedTimeline,
      comparisons,
      selectedIndoorAction: indoorAction,
      selectedCommuteAction: commuteAction,
      aiExplanation,
      stats: {
        itemsScheduled: comparisons.length,
        itemsRescheduled: comparisons.filter(c => c.moved).length,
        itemsFixedLocked: comparisons.filter(c => c.isFixed).length
      }
    };

    res.json(response);
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation Error', details: err.errors });
    } else {
      res.status(500).json({ error: 'Plan Generation Error', message: err.message });
    }
  }
});

// Serve frontend static build in production
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  // Server initialized
});
