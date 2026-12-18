# `src/features/list`: T02 List screen

US01–US03 (#10–#12). The screen is split so later stories touch different files:

| File                      | What                                                                                                                      | Later stories            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `list-screen.tsx`         | Composes the parts, reads `useCurrentPurchase`, keyboard handling                                                         | small wiring only        |
| `top-line.tsx`            | Status dot / ☁↑, store name; 🔍 search field with ✕; ⇅ (highlighted if set)                                               | #20 T16                  |
| `item-list.tsx`           | FlashList with search/filter/sort applied, empty states, "N itens sem preço"                                              |                          |
| `item-row.tsx`            | One row: name, total, deal chip, details; tap (or "Editar" action) to edit                                                |                          |
| `item-text.ts`            | Row texts and screen reader label (pure)                                                                                  |                          |
| `total-block.tsx`         | Mini mascot, total, budget bar, "Restam…" / "Sem orçamento · definir", ⓘ                                                  | #20 T16 Orçamento action |
| `entry-field.tsx`         | The single input: parse, error + pattern, decimal-comma question, (?) help; edit mode with "discard unsaved text?" (UC02) |                          |
| `syntax-help-sheet.tsx`   | T07 syntax help; tapping an example copies it to the field                                                                |                          |
| `item-query-store.ts`     | Zustand: search open/term, filter, sort (display only, UC04)                                                              |                          |
| `filter-sort-sheet.tsx`   | ⇅ sheet: filter (todos · sem preço · com desconto) and order                                                              |                          |
| `use-add-item.ts`         | UC01 write: creates a planned purchase for the first item, returns the alert                                              |                          |
| `budget-sheet.tsx`        | T06 budget sheet: set / change / remove, amount in entry-line notation                                                    |                          |
| `use-set-budget.ts`       | RF14 write: `setBudget` + UC05 (resets the alert level), returns the alert                                                |                          |
| `purchase-info-popup.tsx` | T17 popup (ⓘ or mini mascot): mood phrase, money, counts, time, budget action                                             |                          |
| `budget-alert-banner.tsx` | UC05 80% / 100% top banner and its state hook (`useBudgetAlert`)                                                          |                          |
| `swipe-to-delete.tsx`     | UC03 gesture: right-to-left swipe revealing the danger delete area                                                        |                          |
| `use-remove-item.ts`      | UC03 write: remove, "Desfazer" restore in the same position, budget level                                                 |                          |
| `use-update-item.ts`      | UC02 write: replace an item keeping id and position, budget level                                                         |                          |

Pure query functions: `src/domain/item-query` (QUERY-\*).

Tests: `list-screen.test.tsx` (US01–US03), `search-filter-sort.test.tsx` (US06, UI-07), `budget.test.tsx` (US07: UI-08–UI-10), `remove-item.test.tsx` (US05, UI-06) and `edit-item.test.tsx` (US04, UI-04, UI-05) render the screen with in-memory repositories (`src/data/testing`). `ReanimatedSwipeable` is replaced in every test by `__mocks__/react-native-gesture-handler/ReanimatedSwipeable.tsx` (see `src/ui/testing/swipeable-mock.tsx`).
