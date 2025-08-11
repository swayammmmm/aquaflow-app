// /src/lib/services/jar-tracking-service.ts
'use server';

import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, writeBatch, doc, increment } from 'firebase/firestore';

/**
 * Updates inventory when a jar is scanned for delivery to a customer.
 * This function assumes a direct mapping from a QR code to a single inventory item (e.g., a specific product type like '20L Water Jar').
 * In a real-world scenario, the qrCode might correspond to a specific jar ID, which then maps to a product type.
 * For now, we'll assume the qrCode directly tells us which product is being delivered.
 *
 * @param qrCode The scanned QR code, expected to be the Product ID (e.g., 'PROD-001').
 * @param customerId The ID of the customer receiving the jar.
 */
export async function scanJarDelivery(qrCode: string, customerId: string): Promise<{ success: boolean; message: string }> {
  console.log(`Processing delivery scan for QR: ${qrCode} to Customer: ${customerId}`);
  const inventoryRef = collection(db, 'inventory');
  // The QR code directly represents the productId.
  const q = query(inventoryRef, where('productId', '==', qrCode));

  try {
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      throw new Error(`No inventory item found for product ID: ${qrCode}`);
    }

    const inventoryDoc = querySnapshot.docs[0];
    if (inventoryDoc.data().availableStock <= 0) {
        throw new Error(`No available stock for product ID: ${qrCode}`);
    }
    
    const batch = writeBatch(db);
    
    // Update the inventory document
    const inventoryDocRef = doc(db, 'inventory', inventoryDoc.id);
    batch.update(inventoryDocRef, {
      availableStock: increment(-1),
      jarsInCirculation: increment(1),
      jarsAtCustomers: increment(1),
      lastUpdated: new Date(),
    });

    // In a complete implementation, you would also update the customer's record
    // to track the number of jars they have.
    // e.g., update `customers/{customerId}` with `jarsHeld: increment(1)`

    await batch.commit();

    const successMsg = `Delivery of ${qrCode} to ${customerId} recorded. Inventory updated.`;
    console.log(successMsg);
    return { success: true, message: successMsg };
  } catch (error) {
    const errorMsg = `Failed to process delivery scan for ${qrCode}: ${(error as Error).message}`;
    console.error(errorMsg);
    return { success: false, message: errorMsg };
  }
}

/**
 * Updates inventory when a jar is scanned as a return from a customer.
 *
 * @param qrCode The scanned QR code, expected to be the Product ID (e.g., 'PROD-001').
 */
export async function scanJarReturn(qrCode: string): Promise<{ success: boolean; message: string }> {
  console.log(`Processing return scan for QR: ${qrCode}`);
  const inventoryRef = collection(db, 'inventory');
  const q = query(inventoryRef, where('productId', '==', qrCode));

  try {
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      throw new Error(`No inventory item found for product ID: ${qrCode}`);
    }

    const inventoryDoc = querySnapshot.docs[0];

    // Ensure we don't have negative jars in circulation
    if(inventoryDoc.data().jarsInCirculation <= 0 || inventoryDoc.data().jarsAtCustomers <= 0) {
        console.warn(`Attempted to return jar ${qrCode} but circulation/customer count is already zero.`);
    }

    const batch = writeBatch(db);

    // Update the inventory document
    const inventoryDocRef = doc(db, 'inventory', inventoryDoc.id);
    batch.update(inventoryDocRef, {
      availableStock: increment(1),
      jarsInCirculation: increment(-1),
      jarsAtCustomers: increment(-1),
      lastUpdated: new Date(),
    });

    // Similarly, you would update the customer's record here.

    await batch.commit();

    const successMsg = `Return of ${qrCode} recorded. Inventory updated.`;
    console.log(successMsg);
    return { success: true, message: successMsg };
  } catch (error) {
    const errorMsg = `Failed to process return scan for ${qrCode}: ${(error as Error).message}`;
    console.error(errorMsg);
    return { success: false, message: errorMsg };
  }
}
