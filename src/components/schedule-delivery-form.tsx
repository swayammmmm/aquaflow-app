"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover"
import { CalendarIcon, PlusCircle, Trash2 } from "lucide-react"
import { Calendar } from "./ui/calendar"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { getCustomers, Customer } from "@/lib/services/customer-service"
import { getProducts, Product } from "@/lib/services/product-service"

const formSchema = z.object({
  customerId: z.string().min(1, { message: "Please select a customer." }),
  products: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.coerce.number().min(1),
    price: z.coerce.number().min(0),
  })).min(1, { message: "Please add at least one product." }),
  scheduledDate: z.date({
    required_error: "A delivery date is required.",
  }),
  notes: z.string().optional(),
})

export type ScheduleDeliveryFormValues = z.infer<typeof formSchema>

type ScheduleDeliveryFormProps = {
  onSubmit: (values: ScheduleDeliveryFormValues) => void;
  isPending: boolean;
  defaultValues?: Partial<ScheduleDeliveryFormValues>;
}

export function ScheduleDeliveryForm({ onSubmit, isPending, defaultValues }: ScheduleDeliveryFormProps) {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        async function fetchData() {
            const [customerData, productData] = await Promise.all([
                getCustomers(),
                getProducts()
            ]);
            setCustomers(customerData);
            setProducts(productData);
        }
        fetchData();
    }, []);

  const form = useForm<ScheduleDeliveryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        products: [{ productId: '', quantity: 1, price: 0 }],
        ...defaultValues
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "products"
  });

  const handleProductChange = (productId: string, index: number) => {
    const product = products.find(p => p.id === productId);
    if (product) {
        form.setValue(`products.${index}.price`, product.basePrice);
        form.setValue(`products.${index}.productId`, productId);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a customer" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers.map(customer => (
                    <SelectItem key={customer.id} value={customer.id!}>
                      {customer.name} - {customer.address.area}, {customer.address.city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div>
            <FormLabel>Products</FormLabel>
            <div className="space-y-2 pt-2">
                {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                        <FormField
                            control={form.control}
                            name={`products.${index}.productId`}
                            render={({ field }) => (
                                <FormItem className="flex-grow">
                                    <Select onValueChange={(value) => handleProductChange(value, index)} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select product" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {products.map(product => (
                                                <SelectItem key={product.id} value={product.id!}>{product.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name={`products.${index}.quantity`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input type="number" placeholder="Qty" className="w-20" {...field} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                    </div>
                ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ productId: '', quantity: 1, price: 0 })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Product
            </Button>
        </div>


        <FormField
          control={form.control}
          name="scheduledDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Delivery Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date < new Date(new Date().setDate(new Date().getDate() - 1))
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Scheduling Delivery..." : "Schedule Delivery"}
        </Button>
      </form>
    </Form>
  )
}
