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
  PlusCircle,
  MoreHorizontal
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const deliveries = [
    { id: 'DEL001', customer: 'Ravi Kumar', address: '123, MG Road, Bangalore', date: '2024-07-28', status: 'Delivered', staff: 'Mohan' },
    { id: 'DEL002', customer: 'Sunita Sharma', address: '456, Park Street, Kolkata', date: '2024-07-28', status: 'Out for Delivery', staff: 'Suresh' },
    { id: 'DEL003', customer: 'Priya Patel', address: '101, Connaught Place, New Delhi', date: '2024-07-29', status: 'Pending', staff: 'Ramesh' },
    { id: 'DEL004', customer: 'Anjali Gupta', address: '234, Anna Salai, Chennai', date: '2024-07-29', status: 'Pending', staff: 'Ramesh' },
    { id: 'DEL005', customer: 'Arjun Singh', address: '789, Juhu Beach, Mumbai', date: '2024-07-27', status: 'Cancelled', staff: 'Mohan' },
];

export default function DeliveriesPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Deliveries"
        description="Schedule and track all your deliveries."
      >
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Schedule Delivery
        </Button>
      </PageHeader>
      
      <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="out_for_delivery">Out for Delivery</TabsTrigger>
            <TabsTrigger value="delivered">Delivered</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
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
                            <TableCell className="font-medium">{delivery.id}</TableCell>
                            <TableCell>{delivery.customer}</TableCell>
                            <TableCell className="text-muted-foreground">{delivery.address}</TableCell>
                            <TableCell>{delivery.date}</TableCell>
                            <TableCell>{delivery.staff}</TableCell>
                            <TableCell>
                                <Badge
                                    variant={
                                        delivery.status === 'Delivered'
                                        ? 'default'
                                        : delivery.status === 'Pending'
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
