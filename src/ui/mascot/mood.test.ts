import { colors, stateColors } from '../tokens';
import { MASCOT_MOODS, MOOD_AURA, moodFromBudgetState } from './mood';

describe('moodFromBudgetState', () => {
  it('maps budget states to moods (design §5)', () => {
    expect(moodFromBudgetState('neutral')).toBe('neutral');
    expect(moodFromBudgetState('ok')).toBe('happy');
    expect(moodFromBudgetState('alert')).toBe('alert');
    expect(moodFromBudgetState('danger')).toBe('worried');
  });
});

describe('MOOD_AURA', () => {
  it('has a color for every mood, tied to the state tokens', () => {
    for (const mood of MASCOT_MOODS) expect(MOOD_AURA[mood]).toMatch(/^#[0-9A-F]{6}$/i);
    expect(MOOD_AURA.worried).toBe(stateColors.danger.pastel);
    expect(MOOD_AURA.celebrate).toBe(colors.lavender);
  });
});
