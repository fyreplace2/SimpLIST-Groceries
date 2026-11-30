// Membership service: owner-only invite and removal (SRS 3.4).
// The client checks are for friendly messages; firestore.rules enforces the same limits server-side.
import { arrayRemove, arrayUnion, deleteField, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { DirectoryEntry, GroceryList } from '../types';
import { AppError } from '../utils/errors';
import { isValidEmail, normalizeEmail } from '../utils/validation';

export async function inviteMember(list: GroceryList, currentUid: string, email: string) {
  if (list.ownerUid !== currentUid) throw new AppError('Only the list creator can invite people.');
  if (!isValidEmail(email)) throw new AppError('Enter a valid email address.');

  const snap = await getDoc(doc(db, 'userDirectory', normalizeEmail(email)));
  if (!snap.exists()) throw new AppError('No SimpLIST account uses that email. They need to register first.');
  const entry = snap.data() as DirectoryEntry;
  if (list.memberUids.includes(entry.uid)) throw new AppError(`${entry.displayName || entry.email} is already on this list.`);

  await updateDoc(doc(db, 'lists', list.id), {
    memberUids: arrayUnion(entry.uid),
    [`members.${entry.uid}`]: { displayName: entry.displayName, email: entry.email },
    updatedAt: serverTimestamp(),
  });
  return entry;
}

export async function removeMember(list: GroceryList, currentUid: string, memberUid: string) {
  if (list.ownerUid !== currentUid) throw new AppError('Only the list creator can remove people.');
  if (memberUid === list.ownerUid) throw new AppError('The list creator cannot be removed.');

  await updateDoc(doc(db, 'lists', list.id), {
    memberUids: arrayRemove(memberUid),
    [`members.${memberUid}`]: deleteField(),
    updatedAt: serverTimestamp(),
  });
}
