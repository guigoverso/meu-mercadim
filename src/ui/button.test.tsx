import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './button';

jest.mock('lucide-react-native', () => jest.requireActual('./testing/lucide-mock'));

describe('Button', () => {
  it('calls onPress and exposes its label to screen readers', async () => {
    const onPress = jest.fn();
    await render(<Button label="Finish shopping" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Finish shopping' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} isDisabled />);

    const button = screen.getByRole('button', { name: 'Save' });
    await fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
  });
});
