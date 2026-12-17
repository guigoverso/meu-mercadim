import { budgetUsagePercent } from './calculations';
import { moodFor, summaryMoodFor } from './mood';

describe('moodFor (UC05)', () => {
  it.each<[string, number, number | null, string, number | null]>([
    ['MOOD-01', 500, null, 'neutral', null],
    ['MOOD-02', 799, 1000, 'happy', 79],
    ['MOOD-03', 800, 1000, 'alert', 80],
    ['MOOD-04', 996, 1000, 'alert', 99],
    ['MOOD-05', 1000, 1000, 'worried', 100],
  ])('%s: total %d / budget %s → %s, shows %s%%', (_id, total, budget, mood, percent) => {
    expect(moodFor(total, budget)).toBe(mood);
    expect(budgetUsagePercent(total, budget)).toBe(percent);
  });
});

describe('summaryMoodFor (T08)', () => {
  it.each<[number, number | null, string]>([
    [500, null, 'celebrate'],
    [900, 1000, 'celebrate'],
    [999, 1000, 'celebrate'],
    [1000, 1000, 'worried'],
    [1500, 1000, 'worried'],
  ])('total %d / budget %s → %s', (total, budget, mood) => {
    expect(summaryMoodFor(total, budget)).toBe(mood);
  });
});
