import {
  Card,
  CardContent,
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
import PageHeader from '@/components/page-header';
import {
  PlusCircle,
  MoreHorizontal
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { db } from '@/lib/firebase';
import { collection, getDocs, DocumentData } from 'firebase/firestore';
import { seedDatabase } from '@/lib/seed';

type InventoryItem = {
  id: string;
  product: string;
  price: number;
  stock: number;
  circulation: number;
  total: number;
}

async function getInventory(): Promise<InventoryItem[]> {
    await seedDatabase();
    const inventoryCollection = collection(db, 'inventory');
    const inventorySnapshot = await getDocs(inventoryCollection);
    if (inventorySnapshot.empty) {
        return [];
    }

    const productsCollection = collection(db, 'products');
    const productsSnapshot = await getDocs(productsCollection);
    const productsData = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return inventorySnapshot.docs.map(doc => {
        const data = doc.data();
        const product = productsData.find(p => p.id === data.productId);
        return {
            id: doc.id,
            product: product?.name || 'Unknown Product',
            price: product?.basePrice || 0,
            stock: data.availableStock,
            circulation: data.jarsInCirculation,
            total: data.totalStock,
        };
    });
}

export default async function InventoryPage() {
  const inventory = await getInventory();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Inventory"
        description="Track your products and jar stock levels."
      >
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Product Stock</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>In Stock</TableHead>
                <TableHead>In Circulation</TableHead>
                <TableHead className="w-[200px]">Stock Level</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.product}</TableCell>
                  <TableCell>₹{item.price}</TableCell>
                  <TableCell>{item.stock}</TableCell>
                  <TableCell className="text-muted-foreground">{item.circulation}</TableCell>
                  <TableCell>
                    <Progress value={(item.stock / item.total) * 100} />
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
                            <DropdownMenuItem>Edit Product</DropdownMenuItem>
                            <DropdownMenuItem>Update Stock</DropdownMenuItem>
                            <DropdownMenuItem>View History</DropdownMenuItem>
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
