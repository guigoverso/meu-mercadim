import { render, screen } from '@testing-library/react-native';

import { ProgressBar } from './progress-bar';

jest.mock('react-native-reanimated', () => jest.requireActual('./testing/reanimated-mock'));

describe('ProgressBar', () => {
  it('exposes the rounded-down percentage to screen readers', async () => {
    await render(
      <ProgressBar ratio={0.996} state="alert" accessibilityLabel="99% of the budget" />,
    );

    const bar = screen.getByRole('progressbar', { name: '99% of the budget' });
    expect(bar).toHaveAccessibilityValue({ min: 0, max: 100, now: 99 });
  });

  it('caps the value at 100 when over budget', async () => {
    await render(<ProgressBar ratio={1.4} state="danger" accessibilityLabel="Over budget" />);

    expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ now: 100 });
  });
});
