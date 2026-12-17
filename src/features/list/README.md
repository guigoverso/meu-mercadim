# `src/features/list`: T02 List screen

US01–US03 (#10–#12). The screen is split so later stories touch different files:

| File                    | What                                                                         | Later stories              |
| ----------------------- | ---------------------------------------------------------------------------- | -------------------------- |
| `list-screen.tsx`       | Composes the parts, reads `useCurrentPurchase`, keyboard handling            | small wiring only          |
| `top-line.tsx`          | Status dot / ☁↑, store name, search and sort icons (disabled for now)        | #15 search/sort, #20 T16   |
| `item-list.tsx`         | FlashList, empty states, "N itens sem preço" footer                          | #15 filter/sort, #14 undo  |
| `item-row.tsx`          | One row: name, total, deal chip, details                                     | #13 tap to edit, #14 swipe |
| `item-text.ts`          | Row texts and screen reader label (pure)                                     |                            |
| `total-block.tsx`       | Mini mascot, total, budget bar, "Restam…" / "Sem orçamento · definir", ⓘ     | #16 budget, T17 popup      |
| `entry-field.tsx`       | The single input: parse, error + pattern, decimal-comma question, (?) help   | #13 edit mode              |
| `syntax-help-sheet.tsx` | T07 syntax help; tapping an example copies it to the field                   |                            |
| `use-add-item.ts`       | UC01 write: creates a planned purchase for the first item, returns the alert | #16 alert banner           |

Tests: `list-screen.test.tsx` renders the screen with in-memory repositories (`src/data/testing`).
