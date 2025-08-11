"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CustomerForm, CustomerFormValues } from "@/components/customer-form";
import { addCustomer } from "@/lib/services/customer-service";
import { useToast } from "@/hooks/use-toast";
import type { ReactNode } from "react";

type AddCustomerDialogProps = {
    children: ReactNode;
}

export function AddCustomerDialog({ children }: AddCustomerDialogProps) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const router = useRouter();

    const handleSubmit = (values: CustomerFormValues) => {
        startTransition(async () => {
            const result = await addCustomer(values);
            if (result.success) {
                toast({
                    title: "Customer Added",
                    description: `Successfully added ${values.name}.`,
                    className: "bg-accent text-accent-foreground",
                });
                setOpen(false);
                router.refresh();
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "Failed to add customer.",
                });
            }
        });
    };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Customer</DialogTitle>
          <DialogDescription>
            Enter the details of the new customer below. Click add when you're done.
          </DialogDescription>
        </DialogHeader>
        <CustomerForm onSubmit={handleSubmit} isPending={isPending} />
      </DialogContent>
    </Dialog>
  );
}
