import { renderHook, waitFor } from '@testing-library/react-native';

import { usePreferences, type SubscriptionState } from '@/data';
import type { UserPreferences } from '@/domain/types';
import { getLanguage, setLanguage } from '@/i18n';

import { useApplyLanguagePreference } from './use-apply-language-preference';

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageTag: 'pt-BR' }] }));
jest.mock('@/data', () => ({ usePreferences: jest.fn() }));

function givenPreferences(data: UserPreferences | undefined) {
  const state: SubscriptionState<UserPreferences> = {
    data,
    isLoading: data === undefined,
    hasPendingWrites: false,
    error: null,
  };
  jest.mocked(usePreferences).mockReturnValue(state);
}

beforeEach(() => setLanguage(null));
afterAll(() => setLanguage(null));

describe('useApplyLanguagePreference', () => {
  it('keeps the system language while the preferences load', async () => {
    givenPreferences(undefined);
    await renderHook(() => useApplyLanguagePreference());

    expect(getLanguage()).toBe('pt-BR');
  });

  it('applies the saved language once the preferences load', async () => {
    givenPreferences(undefined);
    const { rerender } = await renderHook(() => useApplyLanguagePreference());

    givenPreferences({ language: 'en', weekStartsOn: 1 });
    await rerender({});

    await waitFor(() => expect(getLanguage()).toBe('en'));
  });

  it('follows the system language when the saved choice is System', async () => {
    await setLanguage('en');
    givenPreferences({ language: null, weekStartsOn: 1 });
    await renderHook(() => useApplyLanguagePreference());

    await waitFor(() => expect(getLanguage()).toBe('pt-BR'));
  });
});
