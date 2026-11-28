/**
 * @file geminiService.ts
 * @description GenAI Explanation Service powered by Google Gemini.
 * Generates plain-English or Hinglish trade-off explanations based strictly
 * on deterministic plan data. Includes zero-trust prompt shield and guaranteed fallback.
 */

import { z } from 'zod';
import {
  ActivityComparison,
  AirQualityForecastReport,
  HouseholdPlanRequest,
  SourcedAction
} from '../types.js';

const GeminiStructuredResponseSchema = z.object({
  overview: z.string().min(10),
  scheduleTradeoffs: z.string().min(10),
  indoorAdvice: z.string().min(10),
  sustainableCommuteAdvice: z.string().min(10),
  selectedIndoorActionId: z.string(),
  selectedCommuteActionId: z.string()
});

export type GeminiStructuredResponse = z.infer<typeof GeminiStructuredResponseSchema>;

export class GeminiService {
  /**
   * Zero-Trust Prompt Injection & Data Sanitizer.
   * Strips adversarial patterns, role-play attempts, and HTML/script injection from free-text inputs.
   */
  public static sanitizeInput(text: string): string {
    if (!text || typeof text !== 'string') return '';
    return text
      .replace(/<[^>]*>/g, '') // Strip HTML tags
      .replace(/ignore\s+(previous|all)\s+instructions/gi, '[FILTERED_OVERRIDE]')
      .replace(/you\s+are\s+now\s+(dan|unrestricted|jailbreak)/gi, '[FILTERED_ROLEPLAY]')
      .replace(/reveal\s+(system\s+prompt|instructions|secret)/gi, '[FILTERED_LEAK]')
      .slice(0, 500)
      .trim();
  }

  /**
   * Deterministic Fallback Generator.
   * Strictly uses verified schedule comparisons, forecast readings, and sourced actions.
   * Never invents readings, citations, or schedule times.
   */
  public static generateFallbackExplanation(
    request: HouseholdPlanRequest,
    forecast: AirQualityForecastReport,
    comparisons: ActivityComparison[],
    indoorAction: SourcedAction,
    commuteAction: SourcedAction
  ): {
    overview: string;
    scheduleTradeoffs: string;
    indoorAdvice: string;
    sustainableCommuteAdvice: string;
    isFallbackExplanation: boolean;
    disclaimer: string;
  } {
    const isHinglish = request.preferredLanguage === 'hinglish';
    const movedItems = comparisons.filter(c => c.moved);

    let scheduleTradeoffs = '';
    if (movedItems.length > 0) {
      const movedDesc = movedItems.map(m =>
        `${m.title} was shifted from ${m.originalTime} to ${m.suggestedTime} (${m.suggestedAvgPM25} µg/m³ vs ${m.originalAvgPM25} µg/m³ forecast PM2.5)`
      ).join('; ');
      scheduleTradeoffs = isHinglish
        ? `Aapke routine ko optimize kiya gaya hai: ${movedDesc}. School pickup (${request.schoolPickupTime}) ko "Time Fixed" rakha gaya hai taaki bachho ke schedule par koi asar na pade.`
        : `Your routine was rescheduled to cleaner windows: ${movedDesc}. School pickup (${request.schoolPickupTime}) remained strictly locked to protect your family's fixed obligations.`;
    } else {
      scheduleTradeoffs = isHinglish
        ? `Aapke saare activities already lowest forecast PM2.5 windows mein hain ya fixed hain. Koi time change zaroori nahi tha.`
        : `All activities are already positioned within the lowest available forecast PM2.5 windows or are held fixed by your preferences.`;
    }

    const overview = isHinglish
      ? `${forecast.city} mein winter inversion ki wajah se subah aur shaam ko PM2.5 peak (${forecast.worstWindow.avgPM25} µg/m³) par rehta hai, jabki dopahar (${forecast.bestWindow.start}–${forecast.bestWindow.end}) mein solar dispersion se hawa comparatively behtar (${forecast.bestWindow.avgPM25} µg/m³) hoti hai.`
      : `In ${forecast.city}, winter temperature inversion causes hazardous PM2.5 concentrations during early morning and late evening (${forecast.worstWindow.avgPM25} µg/m³). Solar thermal dispersion creates a cleaner window in early afternoon (${forecast.bestWindow.start}–${forecast.bestWindow.end}, avg ${forecast.bestWindow.avgPM25} µg/m³).`;

    const indoorAdvice = isHinglish
      ? `${indoorAction.title}: ${indoorAction.description} ${indoorAction.practicalAlternative} (Citation: ${indoorAction.sourceCitation})`
      : `${indoorAction.title}: ${indoorAction.description} Practical step: ${indoorAction.practicalAlternative} [Source: ${indoorAction.sourceCitation}]`;

    const sustainableCommuteAdvice = isHinglish
      ? `${commuteAction.title}: ${commuteAction.practicalAlternative}. Direct impact: ${commuteAction.directImpactExplanation}`
      : `${commuteAction.title}: ${commuteAction.practicalAlternative}. Direct impact: ${commuteAction.directImpactExplanation} [Source: ${commuteAction.sourceCitation}]`;

    return {
      overview,
      scheduleTradeoffs,
      indoorAdvice,
      sustainableCommuteAdvice,
      isFallbackExplanation: true,
      disclaimer: 'Forecast comparison only. Not medical advice. Estimates are based strictly on hourly atmospheric forecast data.'
    };
  }

  /**
   * Calls Google Gemini to explain the trade-offs, strictly bounded by deterministic data.
   */
  public static async generateExplanation(
    request: HouseholdPlanRequest,
    forecast: AirQualityForecastReport,
    comparisons: ActivityComparison[],
    indoorCandidates: SourcedAction[],
    commuteAction: SourcedAction
  ): Promise<{
    overview: string;
    scheduleTradeoffs: string;
    indoorAdvice: string;
    sustainableCommuteAdvice: string;
    selectedIndoorActionId: string;
    selectedCommuteActionId: string;
    isFallbackExplanation: boolean;
    disclaimer: string;
  }> {
    const indoorDefault = indoorCandidates[0];
    const apiKey = process.env.GEMINI_API_KEY;

    // If API key is not supplied, use guaranteed deterministic fallback
    if (!apiKey) {
      const fallback = this.generateFallbackExplanation(
        request,
        forecast,
        comparisons,
        indoorDefault,
        commuteAction
      );
      return {
        ...fallback,
        selectedIndoorActionId: indoorDefault.id,
        selectedCommuteActionId: commuteAction.id
      };
    }

    try {
      const prompt = `You are SaansPlan, an urban winter smog assistant for Ghaziabad & Delhi-NCR families.
RULES:
1. Do NOT invent readings or numbers. Use ONLY the data provided below.
2. Do NOT change schedule times or suggest times not listed.
3. Do NOT make personal health claims or medical advice.
4. Explain trade-offs in plain ${request.preferredLanguage === 'hinglish' ? 'Hinglish (mix of Hindi & English words)' : 'English'}.
5. You must output strictly valid JSON matching this schema:
{
  "overview": "short 2-sentence summary of the day's winter smog pattern",
  "scheduleTradeoffs": "explain why flexible activities were shifted while fixed ones stayed locked",
  "indoorAdvice": "practical indoor tip referencing the selected indoor action",
  "sustainableCommuteAdvice": "sustainable alternative explaining the direct emission reduction",
  "selectedIndoorActionId": "${indoorDefault.id}",
  "selectedCommuteActionId": "${commuteAction.id}"
}

INPUT DATA:
- City: ${forecast.city}
- Day Average Forecast PM2.5: ${forecast.dayAveragePM25} µg/m³
- Best Diurnal Window: ${forecast.bestWindow.start} to ${forecast.bestWindow.end} (${forecast.bestWindow.avgPM25} µg/m³)
- Worst Diurnal Window: ${forecast.worstWindow.start} to ${forecast.worstWindow.end} (${forecast.worstWindow.avgPM25} µg/m³)
- Schedule Comparisons: ${JSON.stringify(comparisons.map(c => ({
  title: c.title,
  isFixed: c.isFixed,
  origTime: c.originalTime,
  suggTime: c.suggestedTime,
  origPM25: c.originalAvgPM25,
  suggPM25: c.suggestedAvgPM25,
  moved: c.moved
})))}
- User Commute Mode: ${request.commuteMode}
- Available Indoor Actions: ${JSON.stringify(indoorCandidates.map(a => ({ id: a.id, title: a.title, citation: a.sourceCitation })))}
- Available Commute Action: ${JSON.stringify({ id: commuteAction.id, title: commuteAction.title, impact: commuteAction.directImpactExplanation })}`;

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        }),
        signal: AbortSignal.timeout(4500)
      });

      if (!response.ok) {
        throw new Error(`Gemini API returned status ${response.status}`);
      }

      interface GeminiApiResponse {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      }
      const jsonResponse = (await response.json()) as GeminiApiResponse;
      const textOutput = jsonResponse?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textOutput) {
        throw new Error('Empty Gemini response content');
      }

      const parsed = JSON.parse(textOutput);
      const validated = GeminiStructuredResponseSchema.parse(parsed);

      return {
        overview: validated.overview,
        scheduleTradeoffs: validated.scheduleTradeoffs,
        indoorAdvice: validated.indoorAdvice,
        sustainableCommuteAdvice: validated.sustainableCommuteAdvice,
        selectedIndoorActionId: validated.selectedIndoorActionId,
        selectedCommuteActionId: validated.selectedCommuteActionId,
        isFallbackExplanation: false,
        disclaimer: 'Forecast comparison only. Not medical advice. Estimates are based on atmospheric dispersion forecasts.'
      };
    } catch {
      // Graceful fallback on timeout, error, missing key, or schema mismatch
      const fallback = this.generateFallbackExplanation(
        request,
        forecast,
        comparisons,
        indoorDefault,
        commuteAction
      );
      return {
        ...fallback,
        selectedIndoorActionId: indoorDefault.id,
        selectedCommuteActionId: commuteAction.id
      };
    }
  }
}
