/**
 * @file actionCatalog.ts
 * @description Curated, evidence-sourced indoor air hacks and sustainable commute alternatives
 * tailored for severe winter smog conditions (Ghaziabad / Delhi-NCR).
 */

import { SourcedAction, CommuteMode } from '../types.js';

export class ActionCatalog {
  public static readonly INDOOR_ACTIONS: SourcedAction[] = [
    {
      id: 'INDOOR-WET-MOP',
      category: 'indoor_air_hack',
      title: 'Microfiber Damp-Mopping & Zero Dry-Dusting',
      description: 'Replace dry brooms with damp microfiber mopping twice daily during severe winter inversion. Dry sweeping resuspends deposited settled PM2.5/PM10 back into indoor breathing zones.',
      estimatedEffort: 'Low',
      practicalAlternative: 'Use a damp rag or spray water mist before sweeping to trap particulates on the floor surface.',
      directImpactExplanation: 'Directly prevents physical resuspension of sub-micron settled dust particles into the indoor breathing zone.',
      sourceCitation: 'Central Pollution Control Board (CPCB) Indoor Particulate Mitigation Guidelines, 2023.'
    },
    {
      id: 'INDOOR-VENT-TIMING',
      category: 'indoor_air_hack',
      title: 'Solar Thermal Ventilation Window (13:30 - 15:30 Only)',
      description: 'Seal doors and windows tightly during night and early morning when temperature inversion traps ground smog. Ventilate for cross-air exchange exclusively during peak afternoon sun when the atmospheric boundary layer expands.',
      estimatedEffort: 'Medium',
      practicalAlternative: 'Keep north-facing balcony windows closed and open south/west windows cracked only between 13:30 and 15:30.',
      directImpactExplanation: 'Minimizes ingress of peak morning outdoor PM2.5 (380-450 µg/m³) while allowing indoor CO2 release during lowest outdoor PM2.5 hours (170-200 µg/m³).',
      sourceCitation: 'IIT Kanpur Winter Inversion Ventilation Study & NCAP Advisory.'
    },
    {
      id: 'INDOOR-DIY-PURIFIER',
      category: 'indoor_air_hack',
      title: 'Corsi-Rosenthal Box or DIY HEPA Fan Unit',
      description: 'If commercial air purifiers are unavailable, strap a MERV-13 / True-HEPA HVAC filter tightly to the intake of a standard domestic box fan with masking tape.',
      estimatedEffort: 'Medium',
      practicalAlternative: 'Use a single True-HEPA unit in the primary occupied bedroom with doors closed rather than trying to purify the entire open-plan apartment.',
      directImpactExplanation: 'Circulates indoor air through high-efficiency media, capturing up to 85% of ambient indoor PM2.5 without emitting harmful ozone.',
      sourceCitation: 'EPA & UC Davis Corsi-Rosenthal Filtration Protocols, 2022.'
    },
    {
      id: 'INDOOR-KITCHEN-SEAL',
      category: 'indoor_air_hack',
      title: 'Exhaust Hood Containment & Low-Smoke Cooking Protocol',
      description: 'Ensure kitchen exhaust operates at full capacity during tempering (tadka/frying). Close kitchen partition doors so cooking fumes and oil aerosols do not spike bedroom PM2.5 concentrations.',
      estimatedEffort: 'Low',
      practicalAlternative: 'Cover frying pans with lids and boil or steam vegetables instead of deep-frying during severe AQI red alerts.',
      directImpactExplanation: 'Cooking oil aerosolization can spike indoor PM2.5 above 500 µg/m³ within 15 minutes in unventilated Indian kitchens.',
      sourceCitation: 'ICMR Environmental Health Bulletin on Household Air Pollution.'
    }
  ];

  public static readonly COMMUTE_ACTIONS: Record<CommuteMode, SourcedAction> = {
    petrol_diesel_car: {
      id: 'COMMUTE-METRO-RAPIDX',
      category: 'sustainable_commute',
      title: 'Shift Car Solo Commute to Namo Bharat (RRTS) / Delhi Metro Blue/Red Line',
      description: 'Shift from single-occupancy petrol/diesel driving on NH-24/Delhi-Meerut Expressway to the electrified Namo Bharat RRTS or Delhi Metro.',
      estimatedEffort: 'Medium',
      practicalAlternative: 'Park car at Shaheed Sthal (New Bus Adda) or Anand Vihar Metro station and take rapid transit for the arterial leg.',
      directImpactExplanation: 'Direct tailpipe NOx and particulate emissions are reduced to zero on electrified rail corridor, cutting local urban roadway soot.',
      sourceCitation: 'NCRTC Sustainability Impact Assessment & CPCB Urban Transport Emission Ratios.'
    },
    two_wheeler: {
      id: 'COMMUTE-HEPA-CARPOOL',
      category: 'sustainable_commute',
      title: 'Closed-Cabin Carpool or N95-Equipped Shared Shuttle',
      description: 'Open two-wheeler commuting exposes riders to direct vehicular exhaust plumes at tailpipe level where PM2.5 and black carbon concentrations are 3-5x higher than ambient city monitors.',
      estimatedEffort: 'Low',
      practicalAlternative: 'Coordinate with 2-3 neighborhood colleagues for a rotating carpool or shared app-based cab with cabin recirculation (AC recirculation mode on).',
      directImpactExplanation: 'Closed cabin with AC recirculation filters out up to 60-70% of roadway coarse particulates compared to direct ambient open-road exposure on bikes.',
      sourceCitation: 'Clean Air Asia Commuter Exposure Assessment in Asian Megacities.'
    },
    metro_transit: {
      id: 'COMMUTE-ELECTRIC-FEEDER',
      category: 'sustainable_commute',
      title: 'Shared Electric E-Rickshaw Last-Mile Connection',
      description: 'You are already using public rapid transit! Upgrade the final last-mile connection from metro station to home using shared electric three-wheelers (E-rickshaws) instead of idling diesel autos.',
      estimatedEffort: 'Low',
      practicalAlternative: 'Use pre-paid e-rickshaw stands at Vaishali or Dilshad Garden stations.',
      directImpactExplanation: 'Eliminates localized idling emissions outside high-density metro station entry/exit plazas.',
      sourceCitation: 'Bureau of Energy Efficiency (BEE) Last-Mile Urban Mobility Report.'
    },
    carpool_ev: {
      id: 'COMMUTE-OFFPEAK-CHARGING',
      category: 'sustainable_commute',
      title: 'Off-Peak EV Charging & Route Optimization via Bypass Roads',
      description: 'Maintain carpool arrangements and schedule EV charging overnight when regional power grid emissions intensity is lower.',
      estimatedEffort: 'Low',
      practicalAlternative: 'Pre-condition the EV cabin while plugged into the charger at home before embarking.',
      directImpactExplanation: 'Keeps multiple passenger vehicles off congested corridors, preventing stop-and-go localized gridlock.',
      sourceCitation: 'NITI Aayog EV Mobility & Grid Integration Framework.'
    },
    walking_cycling: {
      id: 'COMMUTE-SHIFT-AFTERNOON',
      category: 'sustainable_commute',
      title: 'Reroute Walking/Cycling Away from Heavy Diesel Freight Corridors',
      description: 'During severe winter smog, avoid walking or cycling alongside unpaved arterial roads (GT Road, Mohan Nagar junction) during morning rush hour.',
      estimatedEffort: 'Low',
      practicalAlternative: 'Choose inner residential green colony streets and schedule active travel between 12:30 and 15:30 when solar mixing dilutes ground haze.',
      directImpactExplanation: 'Reduces direct inhalation volume of fine particulate matter during heavy cardio exertion in low-dispersion hours.',
      sourceCitation: 'Ministry of Environment, Forest and Climate Change (MoEFCC) Advisory for Active Commuters.'
    }
  };
}
