"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CustomerInfoProps {
  customerName: string;
  startDate: string;
  contractMonths: number;
  onCustomerNameChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onContractMonthsChange: (value: number) => void;
}

const CONTRACT_OPTIONS = [1, 3, 6, 12, 24, 36];

export function CustomerInfo({
  customerName,
  startDate,
  contractMonths,
  onCustomerNameChange,
  onStartDateChange,
  onContractMonthsChange,
}: CustomerInfoProps) {
  return (
    <section>
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-3">
        Customer
      </h2>
      <div className="grid grid-cols-[1fr_140px_140px] gap-2">
        <Input
          value={customerName}
          onChange={(e) => onCustomerNameChange(e.target.value)}
          placeholder="Customer name"
          className="h-8 text-[13px] bg-background"
        />
        <Input
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="h-8 text-[13px] bg-background"
        />
        <Select
          value={String(contractMonths)}
          onValueChange={(v) => v && onContractMonthsChange(parseInt(v))}
        >
          <SelectTrigger className="h-8 text-[13px] bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONTRACT_OPTIONS.map((m) => (
              <SelectItem key={m} value={String(m)} className="text-[13px]">
                {m} {m === 1 ? "month" : "months"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}
