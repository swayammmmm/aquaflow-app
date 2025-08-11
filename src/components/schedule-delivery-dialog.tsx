"use client";

import { useState, useTransition, ReactNode } from "react";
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
import { ScheduleDeliveryForm, ScheduleDeliveryFormValues } from "@/components/schedule-delivery-form";
import { scheduleDelivery } from "@/lib/services/delivery-service";
import { useToast } from "@/hooks/use-toast";

type ScheduleDeliveryDialogProps = {
    children: ReactNode;
}

export function ScheduleDeliveryDialog({ children }: ScheduleDeliveryDialogProps) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const router = useRouter();

    const handleSubmit = (values: ScheduleDeliveryFormValues) => {
        startTransition(async () => {
            const result = await scheduleDelivery(values);
            if (result.success) {
                toast({
                    title: "Delivery Scheduled",
                    description: `Successfully scheduled delivery.`,
                    className: "bg-accent text-accent-foreground",
                });
                setOpen(false);
                router.refresh();
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "Failed to schedule delivery.",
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
          <DialogTitle>Schedule New Delivery</DialogTitle>
          <DialogDescription>
            Select a customer, add products, and choose a date for the delivery.
          </DialogDescription>
        </DialogHeader>
        <ScheduleDeliveryForm onSubmit={handleSubmit} isPending={isPending} />
      </DialogContent>
    </Dialog>
  );
}
