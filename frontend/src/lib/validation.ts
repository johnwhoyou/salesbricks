import { z } from "zod";

export const orderSchema = z.object({
  customer_name: z.string().min(1, "Customer name is required"),
  start_date: z.string().min(1, "Start date is required"),
  contract_months: z.number().min(1, "Contract must be at least 1 month"),
  plan_id: z.string().min(1, "A plan must be selected"),
});

export type OrderFormValues = z.infer<typeof orderSchema>;
