import { render, screen } from '@testing-library/react-native';

import { Mascot } from './mascot';

jest.mock('@shopify/react-native-skia', () => jest.requireActual('../testing/skia-mock'));
jest.mock('react-native-reanimated', () => jest.requireActual('../testing/reanimated-mock'));

describe('Mascot', () => {
  it('is an image with the given label', async () => {
    await render(<Mascot mood="happy" size={120} accessibilityLabel="Mascot: all under control" />);

    expect(screen.getByRole('image', { name: 'Mascot: all under control' })).toBeOnTheScreen();
  });

  it('is hidden from screen readers without a label (decorative)', async () => {
    await render(<Mascot mood="neutral" size={32} testID="mascot" />);

    expect(screen.queryByRole('image')).toBeNull();
    expect(screen.getByTestId('mascot', { includeHiddenElements: true })).toHaveProp(
      'importantForAccessibility',
      'no-hide-descendants',
    );
  });

  it('switches mood without crashing', async () => {
    const { rerender } = await render(<Mascot mood="happy" size={160} accessibilityLabel="m" />);
    for (const mood of ['alert', 'worried', 'celebrate', 'neutral'] as const) {
      await rerender(<Mascot mood={mood} size={160} accessibilityLabel="m" />);
    }
    expect(screen.getByRole('image', { name: 'm' })).toBeOnTheScreen();
  });
});
