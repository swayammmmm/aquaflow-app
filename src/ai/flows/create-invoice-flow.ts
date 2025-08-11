'use server';

/**
 * @fileOverview A flow for automatically generating an invoice for a completed delivery.
 *
 * - createInvoiceForDelivery - A function that creates an invoice for a given delivery ID.
 * - CreateInvoiceInput - The input type for the createInvoiceForDelivery function.
 * - CreateInvoiceOutput - The return type for the createInvoiceForDelivery function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { db } from '@/lib/firebase';
import { collection, doc, getDoc, addDoc, Timestamp } from 'firebase/firestore';

export const CreateInvoiceInputSchema = z.object({
  deliveryId: z.string().describe('The ID of the delivery to create an invoice for.'),
});
export type CreateInvoiceInput = z.infer<typeof CreateInvoiceInputSchema>;

export const CreateInvoiceOutputSchema = z.object({
  invoiceId: z.string().describe('The ID of the newly created invoice.'),
  amount: z.number().describe('The total amount of the invoice.'),
});
export type CreateInvoiceOutput = z.infer<typeof CreateInvoiceOutputSchema>;

export async function createInvoiceForDelivery(
  input: CreateInvoiceInput
): Promise<CreateInvoiceOutput> {
  return createInvoiceFlow(input);
}

const createInvoiceFlow = ai.defineFlow(
  {
    name: 'createInvoiceFlow',
    inputSchema: CreateInvoiceInputSchema,
    outputSchema: CreateInvoiceOutputSchema,
  },
  async ({ deliveryId }) => {
    // 1. Fetch the delivery document
    const deliveryRef = doc(db, 'deliveries', deliveryId);
    const deliverySnap = await getDoc(deliveryRef);

    if (!deliverySnap.exists()) {
      throw new Error(`Delivery with ID ${deliveryId} not found.`);
    }
    const delivery = deliverySnap.data();

    if (delivery.status !== 'delivered') {
      throw new Error(`Invoice can only be created for delivered orders. Current status: ${delivery.status}`);
    }

    // 2. Calculate the total amount
    let totalAmount = 0;
    for (const item of delivery.products) {
      totalAmount += item.price * item.quantity;
    }

    // 3. Create the invoice object
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 15); // Due in 15 days

    const newInvoice = {
      customerId: delivery.customerId,
      deliveryIds: [deliveryId],
      amount: totalAmount,
      dueDate: Timestamp.fromDate(dueDate),
      status: 'sent', // Or 'draft' depending on business logic
      createdAt: Timestamp.now(),
    };

    // 4. Add the new invoice to the 'invoices' collection
    const invoicesCollection = collection(db, 'invoices');
    const docRef = await addDoc(invoicesCollection, newInvoice);

    console.log(`Created new invoice ${docRef.id} for delivery ${deliveryId}`);

    // 5. Return the new invoice ID and amount
    return {
      invoiceId: docRef.id,
      amount: totalAmount,
    };
  }
);