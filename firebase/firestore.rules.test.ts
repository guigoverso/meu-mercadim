/**
 * Firestore security rules, RULES-01..07 (docs/09-plano-de-testes.md §4).
 * Runs against the emulator started by `npm run test:rules`.
 */
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  setLogLevel,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';

const OWNER = 'alice';
const OTHER = 'bob';

let env: RulesTestEnvironment;

const validPurchase = () => ({
  status: 'planned',
  placeId: null,
  budgetCents: null,
  budgetAlertLevel: 'none',
  items: {},
  createdAt: Timestamp.fromDate(new Date('2026-12-17T10:00:00Z')),
  startedAt: null,
  completedAt: null,
  updatedAt: Timestamp.now(),
});

const validPlace = () => ({
  name: 'Mercado X',
  coordinates: null,
  address: null,
  addressStatus: 'none',
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now(),
});

const dbAs = (uid: string | null) =>
  uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore();

beforeAll(async () => {
  // Denied writes are expected here; keep the SDK from logging each one as a warning.
  setLogLevel('error');
  env = await initializeTestEnvironment({
    projectId: 'demo-meu-mercadim',
    firestore: { rules: readFileSync(resolve(__dirname, 'firestore.rules'), 'utf8') },
  });
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), `users/${OWNER}/purchases/p1`), validPurchase());
  });
});

describe('RULES-01 owner reads and writes users/{uid}/purchases', () => {
  it('allows read, create, update with an item and delete', async () => {
    const db = dbAs(OWNER);
    await assertSucceeds(getDoc(doc(db, `users/${OWNER}/purchases/p1`)));
    await assertSucceeds(setDoc(doc(db, `users/${OWNER}/purchases/p2`), validPurchase()));
    await assertSucceeds(
      updateDoc(doc(db, `users/${OWNER}/purchases/p2`), {
        status: 'inProgress',
        startedAt: Timestamp.now(),
        budgetCents: 15000,
        'items.i1': { name: 'arroz', quantity: 2, unitPriceCents: 1090, position: 0 },
      }),
    );
    await assertSucceeds(deleteDoc(doc(db, `users/${OWNER}/purchases/p2`)));
  });

  it('allows the owner to write preferences and places', async () => {
    const db = dbAs(OWNER);
    await assertSucceeds(
      setDoc(doc(db, `users/${OWNER}`), { preferences: { language: 'en', weekStartsOn: 1 } }),
    );
    await assertSucceeds(setDoc(doc(db, `users/${OWNER}/places/pl1`), validPlace()));
  });
});

describe('RULES-02 another user', () => {
  it('denies reading and writing purchases of someone else', async () => {
    const db = dbAs(OTHER);
    await assertFails(getDoc(doc(db, `users/${OWNER}/purchases/p1`)));
    await assertFails(setDoc(doc(db, `users/${OWNER}/purchases/p3`), validPurchase()));
    await assertFails(getDoc(doc(db, `users/${OWNER}`)));
  });
});

describe('RULES-03 signed out', () => {
  it('denies every access', async () => {
    const db = dbAs(null);
    await assertFails(getDoc(doc(db, `users/${OWNER}/purchases/p1`)));
    await assertFails(setDoc(doc(db, `users/${OWNER}/purchases/p4`), validPurchase()));
    await assertFails(setDoc(doc(db, `users/${OWNER}/places/pl1`), validPlace()));
  });
});

describe('purchase field validation', () => {
  it('RULES-04 denies an invalid status', async () => {
    const db = dbAs(OWNER);
    await assertFails(
      setDoc(doc(db, `users/${OWNER}/purchases/p5`), { ...validPurchase(), status: 'done' }),
    );
    await assertFails(updateDoc(doc(db, `users/${OWNER}/purchases/p1`), { status: 'done' }));
  });

  it('RULES-05 denies a non-integer budget', async () => {
    const db = dbAs(OWNER);
    await assertFails(updateDoc(doc(db, `users/${OWNER}/purchases/p1`), { budgetCents: 10.5 }));
    await assertFails(updateDoc(doc(db, `users/${OWNER}/purchases/p1`), { budgetCents: 0 }));
    await assertSucceeds(updateDoc(doc(db, `users/${OWNER}/purchases/p1`), { budgetCents: 1050 }));
  });

  it('RULES-06 denies an invalid budget alert level', async () => {
    const db = dbAs(OWNER);
    await assertFails(
      updateDoc(doc(db, `users/${OWNER}/purchases/p1`), { budgetAlertLevel: 'high' }),
    );
  });
});

describe('RULES-07 place name', () => {
  it('denies an empty or missing name', async () => {
    const db = dbAs(OWNER);
    await assertFails(setDoc(doc(db, `users/${OWNER}/places/pl2`), { ...validPlace(), name: '' }));
    const { name: _omitted, ...withoutName } = validPlace();
    await assertFails(setDoc(doc(db, `users/${OWNER}/places/pl3`), withoutName));
  });
});
