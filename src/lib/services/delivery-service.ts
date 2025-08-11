'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, doc, Timestamp, getDoc } from 'firebase/firestore';
import { Customer } from './customer-service';

export interface DeliveryProduct {
    productId: string;
    quantity: number;
    price: number;
}

export interface Delivery {
  id?: string;
  customerId: string;
  staffId?: string;
  products: DeliveryProduct[];
  scheduledDate: Timestamp;
  actualDeliveryDate?: Timestamp;
  status: 'scheduled' | 'in_transit' | 'delivered' | 'failed';
  address: Customer['address'];
  notes?: string;
  jarReturns?: Array<{
    productId: string;
    quantity: number;
  }>;
  routeId?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ScheduleDeliveryData {
    customerId: string;
    products: DeliveryProduct[];
    scheduledDate: Date;
    notes?: string;
}

export async function scheduleDelivery(deliveryData: ScheduleDeliveryData): Promise<{ success: boolean; id?: string, error?: string }> {
  if (!deliveryData.customerId || !deliveryData.products.length || !deliveryData.scheduledDate) {
    return { success: false, error: 'Missing required fields' };
  }

  try {
    const customerRef = doc(db, 'customers', deliveryData.customerId);
    const customerSnap = await getDoc(customerRef);

    if (!customerSnap.exists()) {
        return { success: false, error: 'Customer not found.' };
    }
    const customer = customerSnap.data() as Customer;


    const deliveriesCollection = collection(db, 'deliveries');
    const newDelivery: Omit<Delivery, 'id'> = {
        ...deliveryData,
        scheduledDate: Timestamp.fromDate(deliveryData.scheduledDate),
        status: 'scheduled',
        address: customer.address,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    }
    const docRef = await addDoc(deliveriesCollection, newDelivery);
    
    console.log('Delivery scheduled with ID: ', docRef.id);
    return { success: true, id: docRef.id };
  } catch (e) {
    console.error('Error scheduling delivery: ', e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred';
    return { success: false, error: `Failed to schedule delivery: ${errorMessage}` };
  }
}
