import {
  Card,
  CardContent,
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
  PlusCircle,
  MoreHorizontal
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { db } from '@/lib/firebase';
import { collection, getDocs, DocumentData, Timestamp, query } from 'firebase/firestore';
import { ScheduleDeliveryDialog } from '@/components/schedule-delivery-dialog';

type Delivery = {
    id: string;
    customer: string;
    address: string;
    date: string;
    staff: string;
    status: string;
}

async function getDeliveries(): Promise<Delivery[]> {
    const deliveriesCollection = collection(db, 'deliveries');
    const q = query(deliveriesCollection);
    const deliveriesSnapshot = await getDocs(q);
    
    if (deliveriesSnapshot.empty) {
        return [];
    }
    
    const customersCollection = collection(db, 'customers');
    const customersSnapshot = await getDocs(customersCollection);
    const customersData = customersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const staffCollection = collection(db, 'staff');
    const staffSnapshot = await getDocs(staffCollection);
    const staffData = staffSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return deliveriesSnapshot.docs.map(doc => {
        const data = doc.data();
        const customer = customersData.find(c => c.id === data.customerId);
        const staff = staffData.find(s => s.id === data.staffId);
        return {
            id: doc.id,
            customer: customer?.name || 'Unknown Customer',
            address: `${data.address.street}, ${data.address.city}`,
            date: (data.scheduledDate as Timestamp).toDate().toLocaleDateString(),
            staff: staff?.name || 'Unassigned',
            status: data.status.charAt(0).toUpperCase() + data.status.slice(1).replace(/_/g, ' '),
        }
    });
}


export default async function DeliveriesPage() {
  const deliveries = await getDeliveries();
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Deliveries"
        description="Schedule and track all your deliveries."
      >
        <ScheduleDeliveryDialog>
          <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Schedule Delivery
          </Button>
        </ScheduleDeliveryDialog>
      </PageHeader>
      
      <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
            <TabsTrigger value="in_transit">In Transit</TabsTrigger>
            <TabsTrigger value="delivered">Delivered</TabsTrigger>
            <TabsTrigger value="failed">Failed</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Delivery ID</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Address</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Staff</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {deliveries.map((delivery) => (
                            <TableRow key={delivery.id}>
                            <TableCell className="font-medium">{delivery.id.substring(0, 7)}</TableCell>
                            <TableCell>{delivery.customer}</TableCell>
                            <TableCell className="text-muted-foreground">{delivery.address}</TableCell>
                            <TableCell>{delivery.date}</TableCell>
                            <TableCell>{delivery.staff}</TableCell>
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
                                        ? 'bg-accent text-accent-foreground capitalize'
                                        : delivery.status === 'Failed'
                                        ? 'bg-destructive/20 text-destructive capitalize'
                                        : 'capitalize'
                                    }
                                    >
                                    {delivery.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem>View Details</DropdownMenuItem>
                                        <DropdownMenuItem>Update Status</DropdownMenuItem>
                                        <DropdownMenuItem>Cancel Delivery</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
