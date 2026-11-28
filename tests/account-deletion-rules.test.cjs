const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const sdk = require('firebase/firestore');
if (!process.env.FIRESTORE_EMULATOR_HOST) throw Error('Isolated rule test host required');
const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const setup = initializeTestEnvironment({ projectId: 'demo-book-deletion-tests', firestore: { host, port: Number(port), rules: fs.readFileSync('firestore.rules', 'utf8') } });
const requestDeletion = new Function(...Object.keys(sdk), fs.readFileSync('deletion-store.js', 'utf8').replace(/^import .*;\r?\n/gm, '').replaceAll('export ', '') + '\nreturn requestDeletion;')(...Object.values(sdk));
after(async () => (await setup).cleanup());
test('deletion requests are durable, idempotent, private and cannot assert fulfillment', async () => {
  const env = await setup;
  await env.withSecurityRulesDisabled(async ctx => {
    await sdk.setDoc(sdk.doc(ctx.firestore(), 'adminGrants/staff'), { status: 'active', role: 'superuser' });
    await sdk.setDoc(sdk.doc(ctx.firestore(), 'memberships/library_operator'), { uid: 'operator', libraryId: 'library', role: 'operator', status: 'active' });
  });
  const reader = env.authenticatedContext('reader').firestore(), other = env.authenticatedContext('other').firestore();
  const staff = env.authenticatedContext('staff').firestore(), guest = env.unauthenticatedContext().firestore();
  const record = { uid: 'reader', status: 'requested', scope: 'account-and-associated-data', source: 'android', requestedAt: sdk.serverTimestamp() };
  const path = 'accountDeletionRequests/reader';
  await assertSucceeds(sdk.getDoc(sdk.doc(reader, path)));
  await assertFails(sdk.getDoc(sdk.doc(guest, path)));
  await assertFails(sdk.setDoc(sdk.doc(other, path), record));
  await assertFails(sdk.setDoc(sdk.doc(guest, path), record));
  for (const bad of [{ ...record, status: 'completed' }, { ...record, uid: 'other' }, { ...record, source: 'untrusted' }, { ...record, scope: 'anything' }, { ...record, requestedAt: new Date(0) }, { ...record, email: 'unnecessary' }]) {
    await assertFails(sdk.setDoc(sdk.doc(reader, path), bad));
  }
  // Android uses the same schema; website retry reads the existing receipt.
  await assertSucceeds(sdk.setDoc(sdk.doc(reader, path), record));
  const first = await requestDeletion(reader, { uid: 'reader' });
  const again = await requestDeletion(reader, { uid: 'reader' });
  assert.equal(first.status, 'requested'); assert.equal(first.source, 'android');
  assert.equal(first.requestedAt.toMillis(), again.requestedAt.toMillis());
  await assertFails(sdk.getDoc(sdk.doc(other, path)));
  await assertFails(sdk.getDoc(sdk.doc(env.authenticatedContext('operator').firestore(), path)));
  await assertSucceeds(sdk.getDoc(sdk.doc(staff, path)));
  await assertFails(sdk.getDocs(sdk.collection(reader, 'accountDeletionRequests')));
  await assertSucceeds(sdk.getDocs(sdk.collection(staff, 'accountDeletionRequests')));
  for (const db of [reader, staff]) {
    await assertFails(sdk.updateDoc(sdk.doc(db, path), { status: 'completed' }));
    await assertFails(sdk.deleteDoc(sdk.doc(db, path)));
  }
  const second = await requestDeletion(other, { uid: 'other' });
  assert.equal(second.source, 'web'); assert.equal(second.scope, 'account-and-associated-data');
});
