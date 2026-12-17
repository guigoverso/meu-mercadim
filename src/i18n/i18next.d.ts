import type { resources } from './resources';

// Typed `t()` keys: unknown keys and namespaces fail the typecheck.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['pt-BR'];
  }
}
