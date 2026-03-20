import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, limit, updateDoc, doc, serverTimestamp } from 'firebase/firestore';

export interface AdoptionListing {
  id?: string;
  name: string;
  species: 'dog' | 'cat' | 'other';
  age?: string;
  gender?: 'male' | 'female' | 'unknown';
  description?: string;
  photoUrl?: string;
  location?: string;
  contact?: string;
  ownerId: string;
  adoptedBy?: string | null;
  createdAt?: any;
}

const COL = 'adoptions';

export async function createAdoption(listing: Omit<AdoptionListing, 'id' | 'createdAt' | 'adoptedBy'>): Promise<string> {
  const ref = await addDoc(collection(db, COL), { ...listing, adoptedBy: null, createdAt: serverTimestamp() });
  return ref.id;
}

export async function fetchAdoptions(max: number = 50): Promise<AdoptionListing[]> {
  const q = query(collection(db, COL), orderBy('createdAt', 'desc'), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

export async function markAdopted(listingId: string, userId: string): Promise<void> {
  const ref = doc(db, COL, listingId);
  await updateDoc(ref, { adoptedBy: userId, updatedAt: serverTimestamp() });
}





