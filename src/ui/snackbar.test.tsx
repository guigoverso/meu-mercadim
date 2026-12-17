import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Snackbar } from './snackbar';

jest.mock('react-native-worklets', () => ({ scheduleOnRN: jest.fn() }));
jest.mock('react-native-reanimated', () => jest.requireActual('./testing/reanimated-mock'));

describe('Snackbar', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('dismisses itself after the duration', async () => {
    const onDismiss = jest.fn();
    await render(
      <Snackbar isVisible message="Item deleted" onDismiss={onDismiss} durationMs={5000} />,
    );

    expect(screen.getByText('Item deleted')).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(4999));
    expect(onDismiss).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('runs the action and dismisses', async () => {
    const onAction = jest.fn();
    const onDismiss = jest.fn();
    await render(
      <Snackbar
        isVisible
        message="Item deleted"
        actionLabel="Undo"
        onAction={onAction}
        onDismiss={onDismiss}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));

    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when never shown', async () => {
    await render(<Snackbar isVisible={false} message="Hidden" onDismiss={jest.fn()} />);
    expect(screen.queryByText('Hidden')).toBeNull();
  });
});
