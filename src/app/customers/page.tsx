"use client";

import {
  Card,
  CardContent,
  CardHeader,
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
  FileDown,
  MoreHorizontal
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { getCustomers as getCustomersFromDb, Customer } from '@/lib/services/customer-service';
import { AddCustomerDialog } from '@/components/add-customer-dialog';
import { useEffect, useState } from 'react';

type CustomerRow = {
    id: string;
    name: string;
    phone: string;
    address: string;
    status: 'active' | 'inactive' | 'suspended';
    dueAmount: number;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

    useEffect(() => {
        async function loadCustomers() {
            const fetchedCustomers = await getCustomersFromDb();
            const customerRows = fetchedCustomers.map(customer => ({
                id: customer.id || 'N/A',
                name: customer.name,
                phone: customer.phone,
                address: `${customer.address.street}, ${customer.address.area}, ${customer.address.city} - ${customer.address.pincode}`,
                status: customer.status,
                dueAmount: (customer as any).balance || 0,
            }));
            setCustomers(customerRows);
        }
        loadCustomers();
    }, []);


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Customers"
        description="Manage your customer database."
      >
        <div className="flex items-center gap-2">
            <Button variant="outline">
                <FileDown className="mr-2 h-4 w-4" />
                Export
            </Button>
            <AddCustomerDialog>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Customer
                </Button>
            </AddCustomerDialog>
        </div>
      </PageHeader>
      <Card>
        <CardHeader>
            <div className="flex items-center justify-between gap-4">
                <Input placeholder="Search customers..." className="max-w-sm" />
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Due Amount</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell className="text-muted-foreground">{customer.address}</TableCell>
                  <TableCell>
                    <Badge variant={customer.status === 'active' ? 'default' : 'secondary'} className={customer.status === 'active' ? 'bg-accent text-accent-foreground capitalize' : 'capitalize'}>
                        {customer.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">₹{customer.dueAmount}</TableCell>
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
                            <DropdownMenuItem>Edit Customer</DropdownMenuItem>
                            <DropdownMenuItem>Create Invoice</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
