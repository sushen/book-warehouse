import { doc, getDocFromServer, runTransaction, serverTimestamp, collection, query, orderBy, limit, getDocsFromServer } from 'firebase/firestore';

// Shared Android/web contract: one immutable reader request per Firebase UID.
export async function requestDeletion(db, user) {
  if (!user?.uid) throw new Error('sign-in-required');
  const ref = doc(db, 'accountDeletionRequests', user.uid);
  await runTransaction(db, async tx => {
    const existing = await tx.get(ref);
    if (existing.exists()) return;
    tx.set(ref, { uid: user.uid, status: 'requested', scope: 'account-and-associated-data', source: 'web', requestedAt: serverTimestamp() });
  });
  // A receipt is shown only after a server read, never from a pending local write.
  return (await getDocFromServer(ref)).data();
}
export async function deletionReceipt(db, uid) {
  return (await getDocFromServer(doc(db, 'accountDeletionRequests', uid))).data() || null;
}
export async function deletionInbox(db) {
  return (await getDocsFromServer(query(collection(db, 'accountDeletionRequests'), orderBy('requestedAt'), limit(100)))).docs.map(item => ({ id: item.id, ...item.data() }));
}
