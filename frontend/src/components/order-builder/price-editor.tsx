"use client";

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
    <div className="flex items-end gap-3">
      <div className="w-24">
        <label className="text-[11px] text-muted-foreground block mb-1">Price override</label>
        <input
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
          className="w-full h-8 px-2 text-[13px] font-mono text-foreground bg-card border border-border rounded-md placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground transition-colors"
        />
      </div>
      <div className="w-20">
        <label className="text-[11px] text-muted-foreground block mb-1">Discount</label>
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
            className="h-8 text-[13px] bg-card border-border rounded-md hover:border-muted-foreground/30"
            onClick={(e) => e.stopPropagation()}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="none" className="text-[13px] text-foreground focus:bg-accent focus:text-accent-foreground">None</SelectItem>
            <SelectItem value="percentage" className="text-[13px] text-foreground focus:bg-accent focus:text-accent-foreground">%</SelectItem>
            <SelectItem value="fixed" className="text-[13px] text-foreground focus:bg-accent focus:text-accent-foreground">$</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {discount && (
        <div className="w-16">
          <label className="text-[11px] text-muted-foreground block mb-1">Value</label>
          <input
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
            className="w-full h-8 px-2 text-[13px] font-mono text-foreground bg-card border border-border rounded-md focus:outline-none focus:border-foreground transition-colors"
          />
        </div>
      )}
    </div>
  );
}
