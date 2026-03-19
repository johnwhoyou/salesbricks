"use client";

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
      <label className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground mb-3 block">
        Customer
      </label>
      <div className="grid grid-cols-[1fr_150px_150px] gap-3">
        <input
          value={customerName}
          onChange={(e) => onCustomerNameChange(e.target.value)}
          placeholder="Customer name"
          className="h-10 px-3 text-[14px] text-foreground bg-card border border-border rounded-lg placeholder:text-muted-foreground focus:outline-none focus:border-foreground focus:ring-1 focus:ring-ring transition-colors"
        />
        <input
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="h-10 px-3 text-[14px] text-foreground bg-card border border-border rounded-lg focus:outline-none focus:border-foreground focus:ring-1 focus:ring-ring transition-colors [color-scheme:light]"
        />
        <Select
          value={String(contractMonths)}
          onValueChange={(v) => v && onContractMonthsChange(parseInt(v))}
        >
          <SelectTrigger className="h-10 text-[14px] bg-card border-border rounded-lg hover:border-muted-foreground/30 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            {CONTRACT_OPTIONS.map((m) => (
              <SelectItem key={m} value={String(m)} className="text-[14px] text-foreground focus:bg-accent focus:text-accent-foreground">
                {m} {m === 1 ? "month" : "months"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}
