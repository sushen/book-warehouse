import { restoreReaderSession } from './firebase-reader-session.js';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import { requestDeletion, deletionReceipt, deletionInbox } from './deletion-store.js';
const el = id => document.getElementById(id);
let auth, db, generation = 0;
const failure = () => { el('feedback').textContent = 'Unable to confirm with the server. No successful request is claimed. Check your connection and try again; a retry will not create a duplicate.'; };
function showReceipt(record) {
  el('receipt').textContent = record ? `Saved request for account ${auth.currentUser.uid}. Status: ${record.status}. Requested: ${record.requestedAt?.toDate().toISOString() || 'timestamp unavailable'}. This is a request receipt, not confirmation of deletion.` : '';
  el('request-form').hidden = !!record;
}
async function inbox() {
  const current = generation;
  try {
    const rows = await deletionInbox(db);
    if (current !== generation) return;
    el('inbox').replaceChildren();
    for (const row of rows) {
      const item = document.createElement('p'); item.className = 'request';
      item.textContent = `${row.uid} · ${row.status} · ${row.requestedAt?.toDate().toISOString() || ''}`;
      el('inbox').append(item);
    }
    if (!rows.length) el('inbox').textContent = 'No saved requests.';
  } catch { if (current === generation) el('inbox').textContent = 'Inbox could not be loaded. Access requires an active administrator grant.'; }
}
el('sign-in').onclick = async () => { try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch { el('feedback').textContent = 'Sign-in did not finish. No deletion request was submitted.'; } };
el('sign-out').onclick = async () => { try { await signOut(auth); } catch { failure(); } };
el('refresh-inbox').onclick = inbox;
el('request-form').onsubmit = async event => {
  event.preventDefault(); if (!el('confirm').checked || !auth.currentUser) return;
  const user = auth.currentUser, current = generation;
  el('submit').disabled = true; el('feedback').textContent = 'Saving request…';
  try {
    const record = await requestDeletion(db, user);
    if (current !== generation) return;
    showReceipt(record); el('feedback').textContent = 'Your request is saved for administrator review. Your account has not been deleted.';
  } catch { if (current === generation) failure(); }
  finally { el('submit').disabled = false; }
};
try {
  const response = await fetch('./spark-config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('setup');
  const config = await response.json();
  if (config.projectId !== 'book-warehouse-staging-261115') throw new Error('setup');
  const session = await restoreReaderSession(config); auth = session.auth; db = getFirestore(session.app);
  onAuthStateChanged(auth, async user => {
    const current = ++generation;
    el('feedback').textContent = ''; el('receipt').textContent = ''; el('inbox').replaceChildren();
    el('request-form').hidden = true; el('admin').hidden = true; el('confirm').checked = false;
    el('sign-in').hidden = !!user; el('sign-out').hidden = !user;
    el('identity').textContent = user ? `Signed in as ${user.email || user.displayName || user.uid}` : 'Sign in to identify the account you want deleted.';
    if (!user) return;
    try {
      const record = await deletionReceipt(db, user.uid);
      if (current !== generation) return;
      showReceipt(record);
    } catch { if (current === generation) failure(); return; }
    try {
      const grant = (await getDocFromServer(doc(db, 'adminGrants', user.uid))).data();
      if (current !== generation || grant?.status !== 'active') return;
      el('admin').hidden = false; await inbox();
    } catch { /* Request submission does not require administrative privileges. */ }
  });
} catch { el('identity').textContent = 'Request service is unavailable. No request has been submitted.'; failure(); }
