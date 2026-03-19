"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    <div className="space-y-4">
      <h2 className="text-sm font-medium text-foreground">Customer Details</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="customer-name" className="text-xs text-muted-foreground">
            Customer Name
          </Label>
          <Input
            id="customer-name"
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
            placeholder="Enter customer name"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="start-date" className="text-xs text-muted-foreground">
            Start Date
          </Label>
          <Input
            id="start-date"
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="contract-months" className="text-xs text-muted-foreground">
            Contract Length
          </Label>
          <Select
            value={String(contractMonths)}
            onValueChange={(v) => v && onContractMonthsChange(parseInt(v))}
          >
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTRACT_OPTIONS.map((m) => (
                <SelectItem key={m} value={String(m)}>
                  {m} {m === 1 ? "month" : "months"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
