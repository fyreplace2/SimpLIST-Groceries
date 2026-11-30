// Grocery item service: items live in the subcollection lists/{listId}/items.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { GroceryItem } from '../types';

const itemsCol = (listId: string) => collection(db, 'lists', listId, 'items');
const itemDoc = (listId: string, itemId: string) => doc(db, 'lists', listId, 'items', itemId);

/**
 * Real-time item feed (SRS 3.6.2). includeMetadataChanges lets the UI show
 * "Saving…" until the server confirms a write, so it never claims a change is
 * saved before it is (SRS 3.6.4).
 */
export function subscribeToItems(
  listId: string,
  onData: (items: GroceryItem[], pendingWrites: boolean, fromCache: boolean) => void,
  onError: (err: unknown) => void,
) {
  const q = query(itemsCol(listId), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    snap => {
      const items = snap.docs.map(d => {
        const data = d.data({ serverTimestamps: 'estimate' });
        return {
          id: d.id,
          itemName: data.itemName,
          checked: !!data.checked,
          createdByUid: data.createdByUid,
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        } as GroceryItem;
      });
      onData(items, snap.metadata.hasPendingWrites, snap.metadata.fromCache);
    },
    onError,
  );
}

export function addItem(listId: string, uid: string, itemName: string) {
  return addDoc(itemsCol(listId), {
    itemName: itemName.trim(),
    checked: false,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function renameItem(listId: string, itemId: string, itemName: string) {
  return updateDoc(itemDoc(listId, itemId), { itemName: itemName.trim(), updatedAt: serverTimestamp() });
}

export function setItemChecked(listId: string, itemId: string, checked: boolean) {
  return updateDoc(itemDoc(listId, itemId), { checked, updatedAt: serverTimestamp() });
}

export function deleteItem(listId: string, itemId: string) {
  return deleteDoc(itemDoc(listId, itemId));
}
