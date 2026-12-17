# `src/data`: Firebase data layer

Firestore is the app's local database (ADR 0003): reads and writes hit the on-disk cache and sync in the background, so the UI **never waits for the network**. Persistent data comes from Firestore listeners; UI-only state goes in small Zustand stores in each feature (ADR 0005).

Import from `@/data` only. Features never touch `@react-native-firebase/*` directly.

## Session

`startSession()` runs once, through `useStartSession()` (`src/features/session`) in the root layout. It restores the persisted Firebase Auth user or signs in anonymously (ADR 0008).

```tsx
import { retrySignIn, useSession } from '@/data';

const { status, uid, isAnonymous, error } = useSession();
// status: 'initializing' | 'signedIn' | 'error'
// 'error' = sign-in failed, usually no internet on the very first launch
// (docs/08-arquitetura.md §7): show "connect to continue" + a button calling retrySignIn().
```

## Reading: hooks

Every hook returns `{ data, isLoading, hasPendingWrites, error }`. `data` is `undefined` until the first snapshot. The first snapshot comes from the local cache, so it is usually immediate. `hasPendingWrites` drives the ☁ / ☁↑ sync indicator. Listeners are cancelled on unmount.

| Hook                                    | `data`                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------- |
| `useCurrentPurchase()`                  | `Purchase \| null`: the purchase in progress, else the newest planned one |
| `usePurchase(id)`                       | `Purchase \| null`                                                        |
| `useCompletedPurchases({ start, end })` | `readonly Purchase[]` with `startedAt` in `[start, end)`, newest first    |
| `usePlaces()`                           | `readonly Place[]` sorted by name                                         |
| `usePreferences()`                      | `UserPreferences` (defaults if never saved)                               |

`useSubscription(key, subscribe)` builds new hooks the same way.

## Writing: repositories

```tsx
import { newItemId, useRepositories } from '@/data';

const repos = useRepositories(); // null until signed in
// Do not await to update the UI: the listeners fire from the cache right away, even offline.
void repos?.purchases.setItem(purchase.id, item, { budgetAlertLevel });
```

The interfaces (ports) are in `src/domain/repositories.ts`. Tests use `createInMemoryRepositories()` from `src/data/testing/in-memory-repositories.ts` and put it in the session store (`useSessionStore.setState({ status: 'signedIn', repositories })`); see `src/features/list/list-screen.test.tsx`.

| Repository  | Methods                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `purchases` | `newId()`, `save(purchase)` (create or replace), `update(id, patch)`, `setItem(id, item, patch?)`, `removeItem(id, itemId, patch?)`, `remove(id)` |
| `places`    | `newId()`, `save(place)`, `remove(id)`                                                                                                            |
| `user`      | `savePreferences(preferences)`                                                                                                                    |

- **IDs are generated on the device:** `repos.purchases.newId()`, `repos.places.newId()`, and `newItemId()` (UUID) for items. All of them work offline.
- **Domain first:** build the new entity with the pure functions in `src/domain` (validation, state machine, budget alert), then pass the result to a repository. Repositories only map and store data.
- **Item edits use field paths** (`items.<id>`), so two devices editing different items do not conflict (ADR 0004). `patch` updates purchase fields in the same atomic write, e.g. `budgetAlertLevel`.
- **`updatedAt` is set by the server** (`serverTimestamp()`). Every other date comes from the device clock, passed in through the domain.

## Files

| File                                     | Role                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------- |
| `firebase/app.ts`                        | Firestore with its persistent cache (100 MB), Auth, optional emulator                 |
| `firebase/converters.ts`                 | Pure document ⇄ entity mapping: Timestamp ⇄ Date, defaults for bad data (unit-tested) |
| `repositories/firestore-repositories.ts` | Firestore implementations of the ports                                                |
| `session.ts`                             | Zustand auth store, `startSession`, `retrySignIn`                                     |
| `hooks.ts`                               | Subscription hooks                                                                    |

## Local emulator

To point a development build at the Emulator Suite instead of the real project, set `EXPO_PUBLIC_FIREBASE_EMULATOR_HOST=10.0.2.2` (Android emulator) before `npx expo start`, and run `npx firebase emulators:start --only auth,firestore`.

## Security rules

The rules are in `firebase/firestore.rules`. Tests RULES-01..07 run on the emulator with `npm run test:rules`. They need Java 11+ on `PATH`, e.g. the Android Studio JBR. Deploy the rules with `npm run deploy:rules` after `npx firebase login`.
