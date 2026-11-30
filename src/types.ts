import type { Timestamp } from 'firebase/firestore';

export type MemberInfo = { displayName: string; email: string };

/** lists/{listId} */
export type GroceryList = {
  id: string;
  name: string;
  ownerUid: string;
  memberUids: string[]; // includes the owner
  members: Record<string, MemberInfo>; // uid -> display info
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

/** lists/{listId}/items/{itemId} */
export type GroceryItem = {
  id: string;
  itemName: string;
  checked: boolean;
  createdByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

/** userDirectory/{normalizedEmail} — lets an owner find a registered user by email. */
export type DirectoryEntry = { uid: string; displayName: string; email: string };
