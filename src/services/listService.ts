// Grocery list service: create, rename, delete and subscribe to lists in Cloud Firestore.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '../firebase';
import type { GroceryList } from '../types';

const listsCol = collection(db, 'lists');

const toList = (id: string, data: any): GroceryList => ({
  id,
  name: data.name,
  ownerUid: data.ownerUid,
  memberUids: data.memberUids ?? [],
  members: data.members ?? {},
  createdAt: data.createdAt ?? null,
  updatedAt: data.updatedAt ?? null,
});

/**
 * Live subscription to every list the user owns or was invited to (SRS 3.3.3, 3.6.1).
 * The array-contains filter matches the Security Rule, so Firestore accepts the query.
 * Returns the unsubscribe function, which callers MUST call on unmount/sign-out (SRS 3.6.3).
 */
export function subscribeToMyLists(
  uid: string,
  onData: (lists: GroceryList[], pendingWrites: boolean) => void,
  onError: (err: unknown) => void,
) {
  const q = query(listsCol, where('memberUids', 'array-contains', uid));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    snap => {
      const lists = snap.docs.map(d => toList(d.id, d.data()));
      // Newest first; a just-created list has a null server timestamp until acknowledged.
      lists.sort((a, b) => (b.createdAt?.toMillis() ?? Date.now()) - (a.createdAt?.toMillis() ?? Date.now()));
      onData(lists, snap.metadata.hasPendingWrites);
    },
    onError,
  );
}

export function subscribeToList(listId: string, onData: (list: GroceryList | null) => void, onError: (err: unknown) => void) {
  return onSnapshot(
    doc(db, 'lists', listId),
    snap => onData(snap.exists() ? toList(snap.id, snap.data()) : null),
    onError,
  );
}

/** New lists are private: the creator is the only member (SRS 3.3.7). */
export function createList(user: User, name: string) {
  return addDoc(listsCol, {
    name: name.trim(),
    ownerUid: user.uid,
    memberUids: [user.uid],
    members: { [user.uid]: { displayName: user.displayName ?? '', email: (user.email ?? '').toLowerCase() } },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function renameList(listId: string, name: string) {
  return updateDoc(doc(db, 'lists', listId), { name: name.trim(), updatedAt: serverTimestamp() });
}

/** Owner only. Firestore does not delete subcollections automatically, so remove items first. */
export async function deleteList(listId: string) {
  const items = await getDocs(collection(db, 'lists', listId, 'items'));
  const batch = writeBatch(db);
  items.forEach(d => batch.delete(d.ref));
  await batch.commit();
  await deleteDoc(doc(db, 'lists', listId));
}
