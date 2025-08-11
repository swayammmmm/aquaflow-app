// NOTE: This is a one-time script to seed the database with initial data.
// In a real production environment, you would use a more robust migration strategy.
'use server';
import { collection, writeBatch, getDocs, DocumentData, doc } from 'firebase/firestore';
import { db } from './firebase';

const customers = [
    { id: 'CUST-001', name: 'Ravi Kumar', phone: '+91 9876543210', address: '123, MG Road, Bangalore', status: 'Active', dueAmount: 0 },
    { id: 'CUST-002', name: 'Sunita Sharma', phone: '+91 8765432109', address: '456, Park Street, Kolkata', status: 'Active', dueAmount: 550 },
    { id: 'CUST-003', name: 'Arjun Singh', phone: '+91 7654321098', address: '789, Juhu Beach, Mumbai', status: 'Inactive', dueAmount: 0 },
    { id: 'CUST-004', name: 'Priya Patel', phone: '+91 6543210987', address: '101, Connaught Place, New Delhi', status: 'Active', dueAmount: 120 },
    { id: 'CUST-005', name: 'Anjali Gupta', phone: '+91 9123456789', address: '234, Anna Salai, Chennai', status: 'Active', dueAmount: 0 },
];

const deliveries = [
    { id: 'DEL001', customer: 'Ravi Kumar', address: '123, MG Road, Bangalore', date: '2024-07-28', status: 'Delivered', staff: 'Mohan' },
    { id: 'DEL002', customer: 'Sunita Sharma', address: '456, Park Street, Kolkata', date: '2024-07-28', status: 'Out for Delivery', staff: 'Suresh' },
    { id: 'DEL003', customer: 'Priya Patel', address: '101, Connaught Place, New Delhi', date: '2024-07-29', status: 'Pending', staff: 'Ramesh' },
    { id: 'DEL004', customer: 'Anjali Gupta', address: '234, Anna Salai, Chennai', date: '2024-07-29', status: 'Pending', staff: 'Ramesh' },
    { id: 'DEL005', customer: 'Arjun Singh', address: '789, Juhu Beach, Mumbai', date: '2024-07-27', status: 'Cancelled', staff: 'Mohan' },
];

const inventory = [
    { id: 'PROD-001', product: '20L Water Jar', price: 80, stock: 450, total: 600, circulation: 150 },
    { id: 'PROD-002', product: '10L Water Jar', price: 50, stock: 200, total: 300, circulation: 100 },
    { id: 'PROD-003', product: '5L Water Bottle', price: 30, stock: 800, total: 1000, circulation: 200 },
    { id: 'PROD-004', product: '1L Water Bottle (Case of 12)', price: 120, stock: 1500, total: 2000, circulation: 500 },
];

const invoices = [
    { id: 'INV-001', customer: 'Ravi Kumar', date: '2024-07-28', amount: 1250, status: 'Paid' },
    { id: 'INV-002', customer: 'Sunita Sharma', date: '2024-07-28', amount: 550, status: 'Due' },
    { id: 'INV-003', customer: 'Priya Patel', date: '2024-07-29', amount: 120, status: 'Due' },
    { id: 'INV-004', customer: 'Anjali Gupta', date: '2024-07-20', amount: 800, status: 'Overdue' },
    { id: 'INV-005', customer: 'Arjun Singh', date: '2024-07-27', amount: 300, status: 'Paid' },
];

const recentDeliveries = [
  { id: 'REC-001', customer: 'Amit Sharma', address: 'A-123, Sector 62, Noida', status: 'Delivered', amount: 250 },
  { id: 'REC-002', customer: 'Priya Singh', address: 'B-45, Phase 3, Mohali', status: 'Pending', amount: 150 },
  { id: 'REC-003', customer: 'Rajesh Kumar', address: 'Flat 501, Sunshine Apartments, Delhi', status: 'Delivered', amount: 250 },
  { id: 'REC-004', customer: 'Sunita Devi', address: 'House 7, Green Park, Delhi', status: 'Out for Delivery', amount: 500 },
  { id: 'REC-005', customer: 'Vikram Singh', address: 'C-9, Industrial Area, Gurgaon', status: 'Cancelled', amount: 0 },
];


async function seedCollection(collectionName: string, data: DocumentData[]) {
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);
    if (snapshot.empty) {
        console.log(`Seeding ${collectionName}...`);
        const batch = writeBatch(db);
        data.forEach(item => {
            const docRef = doc(db, collectionName, item.id);
            batch.set(docRef, item);
        });
        await batch.commit();
        console.log(`${collectionName} seeded.`);
    } else {
        console.log(`${collectionName} already contains data. Skipping seed.`);
    }
}

export async function seedDatabase() {
    try {
        await Promise.all([
            seedCollection('customers', customers),
            seedCollection('deliveries', deliveries),
            seedCollection('inventory', inventory),
            seedCollection('invoices', invoices),
            seedCollection('recentDeliveries', recentDeliveries),
        ]);
        console.log('Database seeding completed successfully.');
        return { success: true };
    } catch (error) {
        console.error("Error seeding database:", error);
        return { success: false, error: (error as Error).message };
    }
}
