'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

export interface Product {
  id?: string;
  name: string; // "20L Water Jar", "5L Bottle"
  size: string; // "20L", "5L", "1L"
  type: 'jar' | 'bottle';
  basePrice: number;
  deposit?: number; // jar deposit amount
  isActive: boolean;
}

export async function getProducts(): Promise<Product[]> {
    const productsCollection = collection(db, 'products');
    const snapshot = await getDocs(productsCollection);
    if (snapshot.empty) {
        return [];
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
}
