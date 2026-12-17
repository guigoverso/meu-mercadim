import { progressBarFill } from './progress-bar-fill';
import { stateColors } from './tokens';

describe('progressBarFill', () => {
  it('fills proportionally in the state pastel', () => {
    expect(progressBarFill(0.42, 'ok')).toEqual({ fraction: 0.42, color: stateColors.ok.pastel });
    expect(progressBarFill(0.85, 'alert')).toEqual({
      fraction: 0.85,
      color: stateColors.alert.pastel,
    });
  });

  it('stays full in danger at or above 100%', () => {
    expect(progressBarFill(1, 'alert')).toEqual({ fraction: 1, color: stateColors.danger.pastel });
    expect(progressBarFill(1.7, 'danger')).toEqual({
      fraction: 1,
      color: stateColors.danger.pastel,
    });
  });

  it('treats negative or invalid ratios as empty', () => {
    expect(progressBarFill(-0.2, 'ok').fraction).toBe(0);
    expect(progressBarFill(Number.NaN, 'neutral').fraction).toBe(0);
  });
});
