'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, doc, setDoc, Timestamp, getDocs } from 'firebase/firestore';

export interface Customer {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    area: string;
    city: string;
    pincode: string;
  };
  status: 'active' | 'inactive' | 'suspended';
}

export async function getCustomers() {
    const customersCollection = collection(db, 'customers');
    const snapshot = await getDocs(customersCollection);
    if (snapshot.empty) {
        return [];
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
}


export async function addCustomer(customer: Omit<Customer, 'id'>): Promise<{ success: boolean; id?: string, error?: string }> {
  if (!customer.name || !customer.phone || !customer.address.street) {
    return { success: false, error: 'Missing required fields' };
  }

  try {
    const customersCollection = collection(db, 'customers');
    const docRef = await addDoc(customersCollection, {
        ...customer,
        balance: 0,
        subscriptions: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });
    // Now update the document to include its own ID.
    await setDoc(doc(db, 'customers', docRef.id), { id: docRef.id }, { merge: true });

    console.log('Customer added with ID: ', docRef.id);
    return { success: true, id: docRef.id };
  } catch (e) {
    console.error('Error adding customer: ', e);
    return { success: false, error: 'Failed to add customer' };
  }
}
