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
import { collection, getDocs, DocumentData, Timestamp } from 'firebase/firestore';
import { seedDatabase } from '@/lib/seed';

type Invoice = {
    id: string;
    customer: string;
    date: string;
    amount: number;
    status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
}

async function getInvoices(): Promise<Invoice[]> {
    await seedDatabase();
    const invoicesCollection = collection(db, 'invoices');
    const invoicesSnapshot = await getDocs(invoicesCollection);
    if (invoicesSnapshot.empty) {
        return [];
    }

    const customersCollection = collection(db, 'customers');
    const customersSnapshot = await getDocs(customersCollection);
    const customersData = customersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return invoicesSnapshot.docs.map(doc => {
        const data = doc.data();
        const customer = customersData.find(c => c.id === data.customerId);
        return {
            id: doc.id,
            customer: customer?.name || 'Unknown Customer',
            date: (data.createdAt as Timestamp).toDate().toLocaleDateString(),
            amount: data.amount,
            status: data.status,
        };
    });
}


export default async function BillingPage() {
  const invoices = await getInvoices();
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Billing & Invoices"
        description="Manage your invoices and track payments."
      >
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Invoice
        </Button>
      </PageHeader>
      
      <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="paid">Paid</TabsTrigger>
            <TabsTrigger value="sent">Sent</TabsTrigger>
            <TabsTrigger value="overdue">Overdue</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <Card>
                <CardContent className="pt-6">
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Invoice ID</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {invoices.map((invoice) => (
                            <TableRow key={invoice.id}>
                            <TableCell className="font-medium">{invoice.id.substring(0,7)}</TableCell>
                            <TableCell>{invoice.customer}</TableCell>
                            <TableCell>{invoice.date}</TableCell>
                            <TableCell>₹{invoice.amount}</TableCell>
                            <TableCell>
                                <Badge
                                    variant={
                                        invoice.status === 'paid'
                                        ? 'default'
                                        : invoice.status === 'sent'
                                        ? 'secondary'
                                        : 'destructive'
                                    }
                                    className={
                                        invoice.status === 'paid'
                                        ? 'bg-accent text-accent-foreground capitalize'
                                        : invoice.status === 'overdue'
                                        ? 'bg-destructive/20 text-destructive capitalize'
                                        : 'capitalize'
                                    }
                                >
                                    {invoice.status}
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
                                        <DropdownMenuItem>View Invoice</DropdownMenuItem>
                                        <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                                        <DropdownMenuItem>Mark as Paid</DropdownMenuItem>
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
