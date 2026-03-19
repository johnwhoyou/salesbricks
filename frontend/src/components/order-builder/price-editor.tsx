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
        <label className="text-[11px] text-[#555] block mb-1">Price override</label>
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
          className="w-full h-8 px-2 text-[13px] font-mono text-white bg-[#0a0a0a] border border-[#222] rounded-md placeholder:text-[#333] focus:outline-none focus:border-[#444] transition-colors"
        />
      </div>
      <div className="w-20">
        <label className="text-[11px] text-[#555] block mb-1">Discount</label>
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
            className="h-8 text-[13px] bg-[#0a0a0a] border-[#222] rounded-md hover:border-[#333]"
            onClick={(e) => e.stopPropagation()}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#111] border-[#222]">
            <SelectItem value="none" className="text-[13px] text-[#ededed] focus:bg-[#222]">None</SelectItem>
            <SelectItem value="percentage" className="text-[13px] text-[#ededed] focus:bg-[#222]">%</SelectItem>
            <SelectItem value="fixed" className="text-[13px] text-[#ededed] focus:bg-[#222]">$</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {discount && (
        <div className="w-16">
          <label className="text-[11px] text-[#555] block mb-1">Value</label>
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
            className="w-full h-8 px-2 text-[13px] font-mono text-white bg-[#0a0a0a] border border-[#222] rounded-md placeholder:text-[#333] focus:outline-none focus:border-[#444] transition-colors"
          />
        </div>
      )}
    </div>
  );
}
