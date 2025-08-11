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

const statCards = [
  {
    title: 'Active Customers',
    value: '1,204',
    icon: Users,
    change: '+15.2% from last month',
  },
  {
    title: 'Pending Payments',
    value: '₹1,50,230',
    icon: CreditCard,
    change: '+8.7% from last month',
  },
  {
    title: "Today's Deliveries",
    value: '82',
    icon: Truck,
    change: '22 completed',
  },
  {
    title: 'Inventory Status',
    value: '500 Jars',
    icon: Package,
    change: '120 in circulation',
  },
];

const recentDeliveries = [
  {
    customer: 'Amit Sharma',
    address: 'A-123, Sector 62, Noida',
    status: 'Delivered',
    amount: '₹250',
  },
  {
    customer: 'Priya Singh',
    address: 'B-45, Phase 3, Mohali',
    status: 'Pending',
    amount: '₹150',
  },
  {
    customer: 'Rajesh Kumar',
    address: 'Flat 501, Sunshine Apartments, Delhi',
    status: 'Delivered',
    amount: '₹250',
  },
  {
    customer: 'Sunita Devi',
    address: 'House 7, Green Park, Delhi',
    status: 'Out for Delivery',
    amount: '₹500',
  },
  {
    customer: 'Vikram Singh',
    address: 'C-9, Industrial Area, Gurgaon',
    status: 'Cancelled',
    amount: '₹0',
  },
];

export default function Dashboard() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Dashboard"
        description="Here's a snapshot of your business today."
      >
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <UserPlus className="mr-2 h-4 w-4" />
            New Customer
          </Button>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Delivery
          </Button>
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
                <TableRow key={delivery.customer}>
                  <TableCell className="font-medium">
                    {delivery.customer}
                  </TableCell>
                  <TableCell>{delivery.address}</TableCell>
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
                  <TableCell className="text-right">{delivery.amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
