import { fireEvent, render, screen } from '@testing-library/react-native';

import { InputField, inputBorder } from './input-field';
import { colors, stateColors } from './tokens';

jest.mock('lucide-react-native', () => jest.requireActual('./testing/lucide-mock'));

describe('inputBorder', () => {
  it('uses the subtle border when idle, primary 2 dp on focus and danger on error', () => {
    expect(inputBorder('idle')).toEqual({ borderColor: colors.border, borderWidth: 1 });
    expect(inputBorder('focused')).toEqual({ borderColor: colors.primary, borderWidth: 2 });
    expect(inputBorder('error')).toEqual({ borderColor: stateColors.danger.text, borderWidth: 2 });
  });
});

describe('InputField', () => {
  it('shows the error message above the field', async () => {
    await render(
      <InputField
        testID="entry"
        value="rice,,"
        onChangeText={jest.fn()}
        errorMessage="Bad quantity"
      />,
    );

    expect(screen.getByText('Bad quantity')).toBeOnTheScreen();
    expect(screen.getByTestId('entry-error')).toBeOnTheScreen();
  });

  it('forwards text changes and focus events', async () => {
    const onChangeText = jest.fn();
    const onFocus = jest.fn();
    await render(
      <InputField testID="entry" value="" onChangeText={onChangeText} onFocus={onFocus} />,
    );

    const input = screen.getByTestId('entry');
    await fireEvent(input, 'focus');
    await fireEvent.changeText(input, 'rice, 2');

    expect(onFocus).toHaveBeenCalled();
    expect(onChangeText).toHaveBeenCalledWith('rice, 2');
    expect(screen.queryByTestId('entry-error')).toBeNull();
  });
});
