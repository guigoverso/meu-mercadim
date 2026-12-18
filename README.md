# Meu Mercadim

[![CI](https://github.com/guigoverso/meu-mercadim/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/guigoverso/meu-mercadim/actions/workflows/ci.yml)

> A grocery list you fill **while you shop**: type one line per item and the app keeps the running total, your budget and your spending history.

**Status:** planning complete · implementation starting (Phase 1)

```
arroz, 2, 10.90, 1kg        → rice · 2 × R$ 10.90 · 1 kg · total R$ 21.80
leite, 6, 4.99*(promo, 5.49) → milk · on sale, was R$ 5.49
```

## Why

Classic list apps make you open a form and fill several fields per item, which is hard with a cart in one hand. Meu Mercadim parses a single line of text per item, works offline inside the store, and turns every purchase into data: spending per week, most expensive products and price history per store.

## Features

- **One-line entry** with a small syntax: `name, quantity, price, size`, plus deals with `*` and the original price.
- **Live total and budget**, with a mascot that reacts to how much of the budget is used.
- **Offline-first**: everything works without signal and syncs later.
- **Store detection** by GPS, editable.
- **History calendar** and **dashboard** (weekly/monthly spending, price history, price per store).
- **Portuguese (pt-BR) and English** UI.

## Tech stack

|         |                                                                                |
| ------- | ------------------------------------------------------------------------------ |
| App     | React Native · Expo (development build) · Expo Router · TypeScript             |
| Backend | Firebase Auth (anonymous → Google) · Cloud Firestore with native offline cache |
| UI      | React Native Skia (watercolor illustrations) · Reanimated · Lucide icons       |
| State   | Firestore listeners · Zustand                                                  |
| i18n    | i18next · `Intl`                                                               |
| Tests   | Jest · fast-check · React Native Testing Library · Firebase Emulator · Maestro |

Every technical choice is recorded as an [Architecture Decision Record](docs/adr/README.md).

## Firebase setup

1. In the Firebase console (project `meu-mercadim`), enable **Anonymous** sign-in and create the Firestore database.
2. Download `google-services.json` from the Firebase project (it covers both `com.meumercadim.app` and the development variant `com.meumercadim.app.dev`) into the repository root. It is git-ignored.
3. Build the development build: `npx expo prebuild --platform android --clean`, then `npx expo run:android`.
4. Security rules: `npm run test:rules` runs the tests on the emulator (needs Java 11+). `npx firebase login`, then `npm run deploy:rules`, publishes the rules and indexes.

The data-layer API for screens is described in [`src/data/README.md`](src/data/README.md).

## Documentation

The product and engineering documentation is written in **Portuguese**:

|                                                                                                                                                                         |                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| [Vision](docs/01-visao.md) · [Requirements](docs/02-requisitos.md) · [User stories](docs/03-historias.md) · [Glossary](docs/04-glossario.md)                            | What and why         |
| [Domain model](docs/05-dominio.md) · [Use cases](docs/06-casos-de-uso.md) · [Screens](docs/07-telas.md)                                                                 | Behaviour            |
| [Architecture](docs/08-arquitetura.md) · [ADRs](docs/adr/README.md) · [Test plan](docs/09-plano-de-testes.md) · [Development plan](docs/11-plano-de-desenvolvimento.md) | How                  |
| [Style guide](docs/design/README.md) · [Visual preview](docs/design/preview.html) · [Code guide](docs/10-guia-de-codigo.md)                                             | Look and conventions |

## Roadmap

| Phase | Scope                                                                          |
| ----- | ------------------------------------------------------------------------------ |
| 0     | Documentation and design ✅                                                    |
| 1     | Line parser, list, totals, budget, i18n, Firestore offline with anonymous auth |
| 2     | Google sign-in (linking the anonymous account)                                 |
| 3     | Purchase lifecycle, places with GPS, history calendar                          |
| 4     | Dashboard and price comparison                                                 |
| 5     | Extra insights, polish, release build                                          |

---

### 🇧🇷 Em português

App Android de lista de mercado feita **durante** a compra: cada item é uma linha de texto (`arroz, 2, 10.90, 1kg`), e o app calcula o total, acompanha o orçamento e guarda o histórico de gastos. Funciona offline. Toda a documentação do projeto está em [`docs/`](docs/README.md).

## License

[MIT](LICENSE)
