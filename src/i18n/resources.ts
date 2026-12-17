import enBudget from './locales/en/budget.json';
import enCommon from './locales/en/common.json';
import enList from './locales/en/list.json';
import enMascot from './locales/en/mascot.json';
import enSettings from './locales/en/settings.json';
import enTabs from './locales/en/tabs.json';
import ptBudget from './locales/pt-BR/budget.json';
import ptCommon from './locales/pt-BR/common.json';
import ptList from './locales/pt-BR/list.json';
import ptMascot from './locales/pt-BR/mascot.json';
import ptSettings from './locales/pt-BR/settings.json';
import ptTabs from './locales/pt-BR/tabs.json';

import type { Language } from '@/domain/types';

/**
 * Translations split per feature (docs/11 §4.3): each feature is an i18next namespace.
 * To add a feature, create `locales/<lang>/<feature>.json` in both languages and register it here.
 */
export const resources = {
  'pt-BR': {
    common: ptCommon,
    tabs: ptTabs,
    list: ptList,
    mascot: ptMascot,
    budget: ptBudget,
    settings: ptSettings,
  },
  en: {
    common: enCommon,
    tabs: enTabs,
    list: enList,
    mascot: enMascot,
    budget: enBudget,
    settings: enSettings,
  },
} as const satisfies Record<Language, Record<string, unknown>>;

export type Namespace = keyof (typeof resources)['pt-BR'];

export const NAMESPACES = Object.keys(resources['pt-BR']) as Namespace[];
