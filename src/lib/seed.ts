// NOTE: This is a one-time script to seed the database with initial data.
// In a real production environment, you would use a more robust migration strategy.
'use server';
import { collection, writeBatch, getDocs, DocumentData, doc, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

const customers = [
    {
        id: 'CUST-001',
        name: 'Ravi Kumar',
        email: 'ravi.kumar@example.com',
        phone: '+91 9876543210',
        address: {
            street: '123, MG Road',
            area: 'Koramangala',
            city: 'Bangalore',
            pincode: '560034',
        },
        status: 'active',
        balance: 0,
        subscriptions: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    },
    {
        id: 'CUST-002',
        name: 'Sunita Sharma',
        email: 'sunita.sharma@example.com',
        phone: '+91 8765432109',
        address: {
            street: '456, Park Street',
            area: 'Park Circus',
            city: 'Kolkata',
            pincode: '700016',
        },
        status: 'active',
        balance: 550,
        subscriptions: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    },
    {
        id: 'CUST-003',
        name: 'Priya Patel',
        email: 'priya.patel@example.com',
        phone: '+91 6543210987',
        address: {
            street: 'F-Block, Inner Circle',
            area: 'Connaught Place',
            city: 'New Delhi',
            pincode: '110001',
        },
        status: 'active',
        balance: 120,
        subscriptions: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    },
];

const products = [
    { id: 'PROD-001', name: '20L Water Jar', size: '20L', type: 'jar', basePrice: 80, deposit: 150, isActive: true },
    { id: 'PROD-002', name: '10L Water Jar', size: '10L', type: 'jar', basePrice: 50, deposit: 100, isActive: true },
    { id: 'PROD-003', name: '5L Water Bottle', size: '5L', type: 'bottle', basePrice: 30, isActive: true },
    { id: 'PROD-004', name: '1L Water Bottle', size: '1L', type: 'bottle', basePrice: 10, isActive: true },
]

const deliveries = [
    {
        id: 'DEL001',
        customerId: 'CUST-001',
        products: [{ productId: 'PROD-001', quantity: 2, price: 80 }],
        scheduledDate: Timestamp.fromDate(new Date('2024-07-28')),
        status: 'delivered',
        address: { street: '123, MG Road', area: 'Koramangala', city: 'Bangalore', pincode: '560034' },
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    },
    {
        id: 'DEL002',
        customerId: 'CUST-002',
        products: [{ productId: 'PROD-001', quantity: 1, price: 80 }],
        scheduledDate: Timestamp.fromDate(new Date('2024-07-28')),
        status: 'in_transit',
        address: { street: '456, Park Street', area: 'Park Circus', city: 'Kolkata', pincode: '700016' },
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    },
    {
        id: 'DEL003',
        customerId: 'CUST-003',
        products: [{ productId: 'PROD-002', quantity: 1, price: 50 }],
        scheduledDate: Timestamp.fromDate(new Date('2024-07-29')),
        status: 'scheduled',
        address: { street: 'F-Block, Inner Circle', area: 'Connaught Place', city: 'New Delhi', pincode: '110001' },
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    },
];

const inventory = [
    { id: 'INV-001', productId: 'PROD-001', totalStock: 600, availableStock: 450, jarsInCirculation: 150, jarsAtCustomers: 100, lostJars: 5, lastUpdated: Timestamp.now() },
    { id: 'INV-002', productId: 'PROD-002', totalStock: 300, availableStock: 200, jarsInCirculation: 100, jarsAtCustomers: 70, lostJars: 2, lastUpdated: Timestamp.now() },
];

const invoices = [
    {
        id: 'INV-001',
        customerId: 'CUST-001',
        deliveryIds: ['DEL001'],
        amount: 160,
        dueDate: Timestamp.fromDate(new Date('2024-08-10')),
        status: 'paid',
        paidAt: Timestamp.fromDate(new Date('2024-07-29')),
        createdAt: Timestamp.now(),
    },
    {
        id: 'INV-002',
        customerId: 'CUST-002',
        deliveryIds: [],
        amount: 550,
        dueDate: Timestamp.fromDate(new Date('2024-08-12')),
        status: 'overdue',
        createdAt: Timestamp.now(),
    },
    {
        id: 'INV-003',
        customerId: 'CUST-003',
        deliveryIds: [],
        amount: 120,
        dueDate: Timestamp.fromDate(new Date('2024-08-15')),
        status: 'sent',
        createdAt: Timestamp.now(),
    },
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
            seedCollection('products', products),
            seedCollection('deliveries', deliveries),
            seedCollection('inventory', inventory),
            seedCollection('invoices', invoices),
        ]);
        console.log('Database seeding completed successfully.');
        return { success: true };
    } catch (error) {
        console.error("Error seeding database:", error);
        return { success: false, error: (error as Error).message };
    }
}
