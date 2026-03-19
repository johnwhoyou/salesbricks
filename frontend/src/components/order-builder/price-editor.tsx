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
import type { Discount } from "@/lib/types";

interface PriceEditorProps {
  basePrice: number;
  priceOverride?: number;
  discount?: Discount;
  onPriceOverrideChange: (value: number | undefined) => void;
  onDiscountChange: (discount: Discount | undefined) => void;
}

export function PriceEditor({
  basePrice,
  priceOverride,
  discount,
  onPriceOverrideChange,
  onDiscountChange,
}: PriceEditorProps) {
  return (
    <div className="flex items-end gap-2">
      <div className="w-24">
        <Label className="text-[10px] text-muted-foreground">Override price</Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder={basePrice.toFixed(2)}
          value={priceOverride ?? ""}
          onChange={(e) =>
            onPriceOverrideChange(
              e.target.value ? parseFloat(e.target.value) : undefined
            )
          }
          onClick={(e) => e.stopPropagation()}
          className="h-7 text-[13px] bg-background font-mono"
        />
      </div>
      <div className="w-20">
        <Label className="text-[10px] text-muted-foreground">Discount</Label>
        <Select
          value={discount?.type ?? "none"}
          onValueChange={(v) => {
            if (v === "none") {
              onDiscountChange(undefined);
            } else {
              onDiscountChange({
                type: v as "percentage" | "fixed",
                value: discount?.value ?? 0,
              });
            }
          }}
        >
          <SelectTrigger
            className="h-7 text-[13px] bg-background"
            onClick={(e) => e.stopPropagation()}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none" className="text-[13px]">None</SelectItem>
            <SelectItem value="percentage" className="text-[13px]">%</SelectItem>
            <SelectItem value="fixed" className="text-[13px]">$</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {discount && (
        <div className="w-16">
          <Label className="text-[10px] text-muted-foreground">Value</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={discount.value || ""}
            onChange={(e) =>
              onDiscountChange({
                ...discount,
                value: parseFloat(e.target.value) || 0,
              })
            }
            onClick={(e) => e.stopPropagation()}
            className="h-7 text-[13px] bg-background font-mono"
          />
        </div>
      )}
    </div>
  );
}
