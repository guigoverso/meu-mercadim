# `src/features/list`: T02 List screen

US01–US03 (#10–#12). The screen is split so later stories touch different files:

| File                    | What                                                                         | Later stories              |
| ----------------------- | ---------------------------------------------------------------------------- | -------------------------- |
| `list-screen.tsx`       | Composes the parts, reads `useCurrentPurchase`, keyboard handling            | small wiring only          |
| `top-line.tsx`          | Status dot / ☁↑, store name; 🔍 search field with ✕; ⇅ (highlighted if set)  | #20 T16                    |
| `item-list.tsx`         | FlashList with search/filter/sort applied, empty states, "N itens sem preço" | #14 undo                   |
| `item-row.tsx`          | One row: name, total, deal chip, details                                     | #13 tap to edit, #14 swipe |
| `item-text.ts`          | Row texts and screen reader label (pure)                                     |                            |
| `total-block.tsx`       | Mini mascot, total, budget bar, "Restam…" / "Sem orçamento · definir", ⓘ     | #16 budget, T17 popup      |
| `entry-field.tsx`       | The single input: parse, error + pattern, decimal-comma question, (?) help   | #13 edit mode              |
| `syntax-help-sheet.tsx` | T07 syntax help; tapping an example copies it to the field                   |                            |
| `item-query-store.ts`   | Zustand: search open/term, filter, sort (display only, UC04)                 |                            |
| `filter-sort-sheet.tsx` | ⇅ sheet: filter (todos · sem preço · com desconto) and order                 |                            |
| `use-add-item.ts`       | UC01 write: creates a planned purchase for the first item, returns the alert | #16 alert banner           |

Pure query functions: `src/domain/item-query` (QUERY-\*).

Tests: `list-screen.test.tsx` and `search-filter-sort.test.tsx` (US06, UI-07) render the screen with in-memory repositories (`src/data/testing`).
