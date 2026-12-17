# ADR 0006 · Internacionalização

- **Status:** Aceito (2026-12-17)
- **Data:** 2026-12-17
- **Relacionado a:** RNF02, RF40, [guia de estilos §8–9](../design/README.md#8-voz-e-tom)

## Contexto

A interface tem pt-BR e en (RNF02), com troca na hora (RF40) e o idioma do sistema como padrão. Números, moeda e datas seguem o idioma.

## Decisão

- **Textos:** `i18next` + `react-i18next`, com um arquivo JSON por idioma (`pt-BR.json`, `en.json`) e chaves em inglês (`list.empty.title`).
- **Idioma do sistema:** `expo-localization`.
- **Números, moeda e datas:** API `Intl` nativa, via funções de formatação centralizadas (`formatMoney`, `formatMeasure`, `formatDateShort`…).

## Alternativas descartadas

- **`react-intl` (FormatJS):** completo, mas mais verboso.
- **Solução caseira:** sem plural, interpolação nem ferramentas.

## Consequências

- ✅ Biblioteca mais usada no ecossistema; plurais e interpolação prontos.
- ⚠️ **Risco:** o motor Hermes tem `Intl`, mas o suporte a `Intl.RelativeTimeFormat` e `DateTimeFormat.formatRange` precisa ser **verificado** na configuração do projeto. Se faltar, entram *polyfills* do FormatJS só para essas APIs.
- ✅ Um teste automatizado garante que os dois idiomas têm as mesmas chaves.

> **Nota (2026-12-17):** as traduções ficam **divididas por funcionalidade** (`locales/<idioma>/<feature>.json`), para evitar conflitos entre worktrees paralelas ([plano de desenvolvimento §4.3](../11-plano-de-desenvolvimento.md#43-arquivos-compartilhados-fontes-de-conflito)). A decisão de biblioteca não muda.
