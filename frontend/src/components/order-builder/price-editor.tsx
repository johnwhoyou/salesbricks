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
    <div className="flex items-end gap-3 mt-3 p-3 bg-muted/50 rounded-md">
      <div className="flex-1">
        <Label className="text-[11px] text-muted-foreground">Override Price</Label>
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
          className="h-8 text-sm font-mono"
        />
      </div>
      <div className="w-24">
        <Label className="text-[11px] text-muted-foreground">Discount</Label>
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
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="percentage">%</SelectItem>
            <SelectItem value="fixed">$</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {discount && (
        <div className="w-20">
          <Label className="text-[11px] text-muted-foreground">Value</Label>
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
            className="h-8 text-sm font-mono"
          />
        </div>
      )}
    </div>
  );
}
