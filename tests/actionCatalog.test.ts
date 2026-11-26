import { describe, it, expect } from 'vitest';
import { ActionCatalog } from '../server/services/actionCatalog.js';

describe('ActionCatalog — Evidence-Sourced Actions', () => {
  it('should provide verified indoor actions with citations and direct impact', () => {
    expect(ActionCatalog.INDOOR_ACTIONS.length).toBeGreaterThanOrEqual(4);
    ActionCatalog.INDOOR_ACTIONS.forEach(action => {
      expect(action.id).toBeDefined();
      expect(action.title.length).toBeGreaterThan(5);
      expect(action.description.length).toBeGreaterThan(20);
      expect(action.practicalAlternative.length).toBeGreaterThan(10);
      expect(action.directImpactExplanation.length).toBeGreaterThan(10);
      expect(action.sourceCitation.length).toBeGreaterThan(5);
    });
  });

  it('should provide sustainable commute alternatives for all modes', () => {
    const modes = ['petrol_diesel_car', 'two_wheeler', 'metro_transit', 'carpool_ev', 'walking_cycling'] as const;
    modes.forEach(mode => {
      const action = ActionCatalog.COMMUTE_ACTIONS[mode];
      expect(action).toBeDefined();
      expect(action.category).toBe('sustainable_commute');
      expect(action.directImpactExplanation.length).toBeGreaterThan(10);
      expect(action.sourceCitation.length).toBeGreaterThan(5);
    });
  });
});
