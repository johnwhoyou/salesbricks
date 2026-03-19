"use client";

import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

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
  const dateValue = startDate ? parseISO(startDate) : undefined;

  return (
    <div className="space-y-3">
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Customer Details
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label className="text-xs text-muted-foreground">Customer Name</Label>
          <Input
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
            placeholder="Enter customer name"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Start Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <div
                role="button"
                tabIndex={0}
                className={cn(
                  "mt-1.5 flex h-9 w-full items-center gap-2 rounded-md border border-input bg-background px-3 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground",
                  !dateValue && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="h-4 w-4 shrink-0" />
                {dateValue ? format(dateValue, "MMM d, yyyy") : "Pick a date"}
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateValue}
                onSelect={(date) => {
                  if (date) {
                    onStartDateChange(format(date, "yyyy-MM-dd"));
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Contract Length</Label>
          <Select
            value={String(contractMonths)}
            onValueChange={(v) => v && onContractMonthsChange(parseInt(v))}
          >
            <SelectTrigger className="mt-1.5">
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
