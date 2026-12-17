import { fireEvent, render, screen } from '@testing-library/react-native';

import { usePreferences, useRepositories, type SubscriptionState } from '@/data';
import type { UserPreferences } from '@/domain/types';
import { getLanguage, setLanguage } from '@/i18n';

import { SettingsScreen } from './settings-screen';

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageTag: 'pt-BR' }] }));
jest.mock('@/data', () => ({ usePreferences: jest.fn(), useRepositories: jest.fn() }));

const savePreferences = jest.fn(() => Promise.resolve());

function givenPreferences(data: UserPreferences | undefined) {
  const state: SubscriptionState<UserPreferences> = {
    data,
    isLoading: data === undefined,
    hasPendingWrites: false,
    error: null,
  };
  jest.mocked(usePreferences).mockReturnValue(state);
}

beforeEach(async () => {
  await setLanguage(null);
  savePreferences.mockClear();
  jest.mocked(useRepositories).mockReturnValue({
    user: { savePreferences },
  } as unknown as ReturnType<typeof useRepositories>);
});

afterAll(() => setLanguage(null));

describe('SettingsScreen', () => {
  it('marks the saved language as selected', async () => {
    givenPreferences({ language: 'en', weekStartsOn: 1 });
    await render(<SettingsScreen />);

    expect(screen.getByRole('radio', { name: 'English' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Português (Brasil)' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: /Idioma do sistema/ })).not.toBeChecked();
  });

  it('UI-12: choosing English changes the texts on the spot and saves the preference', async () => {
    givenPreferences({ language: null, weekStartsOn: 0 });
    await render(<SettingsScreen />);
    expect(screen.getByRole('header', { name: 'Ajustes' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'English' }));

    expect(getLanguage()).toBe('en');
    expect(screen.getByRole('header', { name: 'Settings' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Language' })).toBeOnTheScreen();
    // Keeps the other preferences (the week start is not reset).
    expect(savePreferences).toHaveBeenCalledWith({ language: 'en', weekStartsOn: 0 });
  });

  it('choosing System goes back to the system language and saves null', async () => {
    givenPreferences({ language: 'en', weekStartsOn: 1 });
    await setLanguage('en');
    await render(<SettingsScreen />);

    await fireEvent.press(screen.getByRole('radio', { name: /System language, Currently/ }));

    expect(getLanguage()).toBe('pt-BR');
    expect(savePreferences).toHaveBeenCalledWith({ language: null, weekStartsOn: 1 });
  });

  it('shows which language the system currently uses', async () => {
    givenPreferences({ language: null, weekStartsOn: 1 });
    await render(<SettingsScreen />);

    expect(screen.getByText('Agora: Português (Brasil)')).toBeOnTheScreen();
  });

  it('does not save again when the selected option is pressed', async () => {
    givenPreferences({ language: 'pt-BR', weekStartsOn: 1 });
    await render(<SettingsScreen />);

    await fireEvent.press(screen.getByRole('radio', { name: 'Português (Brasil)' }));

    expect(savePreferences).not.toHaveBeenCalled();
  });

  it('disables the options until the preferences load', async () => {
    givenPreferences(undefined);
    await render(<SettingsScreen />);

    const english = screen.getByRole('radio', { name: 'English' });
    expect(english).toBeDisabled();
    await fireEvent.press(english);

    expect(savePreferences).not.toHaveBeenCalled();
    expect(getLanguage()).toBe('pt-BR');
  });
});
