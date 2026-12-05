// Engine stub: holds state, steps the generator, exposes scores. All rules TBD.
import { nextEvent, resetGenerator } from './generator.js';

export const VARIABLES = [
  { id: 'var1', label: 'Decision variable 1 (TBD)', options: ['Option A (TBD)', 'Option B (TBD)', 'Option C (TBD)'] },
  { id: 'var2', label: 'Decision variable 2 (TBD)', options: ['Option A (TBD)', 'Option B (TBD)', 'Option C (TBD)'] },
  { id: 'var3', label: 'Decision variable 3 (TBD)', options: ['Option A (TBD)', 'Option B (TBD)', 'Option C (TBD)'] },
];
export const INDICATORS = [
  { id: 'ind1', label: 'Indicator 1 (TBD)' },
  { id: 'ind2', label: 'Indicator 2 (TBD)' },
  { id: 'ind3', label: 'Indicator 3 (TBD)' },
];

export function createEngine() {
  const state = { config: Object.fromEntries(VARIABLES.map((v) => [v.id, 0])), events: [] };
  return {
    state,
    setVar(id, idx) { state.config[id] = idx; },
    step() { const e = nextEvent(state.config); state.events.push(e); return e; },
    reset() { state.events = []; resetGenerator(); },
    scores() { return INDICATORS.map((i) => ({ ...i, value: null })); }, // null = not scored yet (TBD)
  };
}
