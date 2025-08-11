import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/page-header';
import {
  Users,
  CreditCard,
  Truck,
  Package,
  PlusCircle,
  UserPlus,
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, getDocs, DocumentData, Timestamp, query, orderBy, limit, where, getCountFromServer } from 'firebase/firestore';
import { AddCustomerDialog } from '@/components/add-customer-dialog';
import { ScheduleDeliveryDialog } from '@/components/schedule-delivery-dialog';

type StatCard = {
  title: string;
  value: string;
  icon: React.ElementType;
  change: string;
}

async function getDashboardStats(): Promise<StatCard[]> {
    // 1. Active Customers
    const activeCustomersQuery = query(collection(db, 'customers'), where('status', '==', 'active'));
    const activeCustomersSnapshot = await getCountFromServer(activeCustomersQuery);
    const activeCustomersCount = activeCustomersSnapshot.data().count;

    // 2. Pending Payments
    const pendingInvoicesQuery = query(collection(db, 'invoices'), where('status', 'in', ['sent', 'overdue']));
    const pendingInvoicesSnapshot = await getDocs(pendingInvoicesQuery);
    const pendingPayments = pendingInvoicesSnapshot.docs.reduce((sum, doc) => sum + doc.data().amount, 0);

    // 3. Today's Deliveries
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday = new Date(today.setHours(23, 59, 59, 999));
    
    const deliveriesTodayQuery = query(collection(db, 'deliveries'), where('scheduledDate', '>=', Timestamp.fromDate(startOfToday)), where('scheduledDate', '<=', Timestamp.fromDate(endOfToday)));
    const deliveriesTodaySnapshot = await getDocs(deliveriesTodayQuery);
    const todaysDeliveriesCount = deliveriesTodaySnapshot.size;
    const completedDeliveriesCount = deliveriesTodaySnapshot.docs.filter(doc => doc.data().status === 'delivered').length;

    // 4. Inventory Status
    const inventorySnapshot = await getDocs(collection(db, 'inventory'));
    const totalAvailableStock = inventorySnapshot.docs.reduce((sum, doc) => sum + doc.data().availableStock, 0);
    const totalInCirculation = inventorySnapshot.docs.reduce((sum, doc) => sum + doc.data().jarsInCirculation, 0);

    return [
        {
            title: 'Active Customers',
            value: activeCustomersCount.toString(),
            icon: Users,
            change: 'Live data',
        },
        {
            title: 'Pending Payments',
            value: `₹${pendingPayments.toLocaleString('en-IN')}`,
            icon: CreditCard,
            change: 'Outstanding balance',
        },
        {
            title: "Today's Deliveries",
            value: todaysDeliveriesCount.toString(),
            icon: Truck,
            change: `${completedDeliveriesCount} completed`,
        },
        {
            title: 'Inventory Status',
            value: `${totalAvailableStock} Jars`,
            icon: Package,
            change: `${totalInCirculation} in circulation`,
        },
    ];
}


type Delivery = {
  id: string;
  customer: string;
  address: string;
  status: string;
  amount: number;
}

async function getRecentDeliveries(): Promise<Delivery[]> {
    const deliveriesCol = collection(db, 'deliveries');
    const q = query(deliveriesCol, orderBy('scheduledDate', 'desc'), limit(5));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
        return [];
    }

    const customersCollection = collection(db, 'customers');
    const customersSnapshot = await getDocs(customersCollection);
    const customersData = customersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return snapshot.docs.map(doc => {
      const data = doc.data();
      const customer = customersData.find(c => c.id === data.customerId);
      const totalAmount = data.products.reduce((acc: number, p: any) => acc + (p.price * p.quantity), 0);

      return {
        id: doc.id,
        customer: customer?.name || 'Unknown Customer',
        address: `${data.address.street}, ${data.address.city}`,
        status: data.status.charAt(0).toUpperCase() + data.status.slice(1).replace('_', ' '),
        amount: totalAmount,
      };
    });
}


export default async function Dashboard() {
  const [recentDeliveries, statCards] = await Promise.all([
    getRecentDeliveries(),
    getDashboardStats(),
  ]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Dashboard"
        description="Here's a snapshot of your business today."
      >
        <div className="flex items-center gap-2">
          <AddCustomerDialog>
            <Button variant="outline">
              <UserPlus className="mr-2 h-4 w-4" />
              New Customer
            </Button>
          </AddCustomerDialog>
          <ScheduleDeliveryDialog>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Delivery
            </Button>
          </ScheduleDeliveryDialog>
        </div>
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Deliveries</CardTitle>
          <CardDescription>
            An overview of your most recent deliveries.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentDeliveries.map((delivery) => (
                <TableRow key={delivery.id}>
                  <TableCell className="font-medium">
                    {delivery.customer}
                  </TableCell>
                  <TableCell>{delivery.address}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        delivery.status === 'Delivered'
                          ? 'default'
                          : delivery.status === 'Scheduled'
                          ? 'secondary'
                          : 'outline'
                      }
                      className={
                        delivery.status === 'Delivered'
                          ? 'bg-accent text-accent-foreground'
                          : delivery.status === 'Cancelled'
                          ? 'bg-destructive/20 text-destructive'
                          : ''
                      }
                    >
                      {delivery.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">₹{delivery.amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
