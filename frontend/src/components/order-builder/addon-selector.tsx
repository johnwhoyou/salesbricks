"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PriceEditor } from "./price-editor";
import type { Product, SelectedAddon, Discount } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AddonSelectorProps {
  products: Product[];
  selectedProductIds: Set<string>;
  selectedAddons: SelectedAddon[];
  onToggleAddon: (addonId: string) => void;
  onAddonQuantityChange: (addonId: string, quantity: number) => void;
  onAddonPriceOverrideChange: (addonId: string, value: number | undefined) => void;
  onAddonDiscountChange: (addonId: string, discount: Discount | undefined) => void;
}

export function AddonSelector({
  products,
  selectedProductIds,
  selectedAddons,
  onToggleAddon,
  onAddonQuantityChange,
  onAddonPriceOverrideChange,
  onAddonDiscountChange,
}: AddonSelectorProps) {
  const getSelected = (addonId: string) =>
    selectedAddons.find((a) => a.addon_id === addonId);

  const relevantProducts = products.filter(
    (p) => p.addons.length > 0 && selectedProductIds.has(p.id)
  );

  if (relevantProducts.length === 0) {
    return (
      <div className="space-y-3">
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Addons
        </h2>
        <p className="text-sm text-muted-foreground">
          Select a plan to see available addons.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Addons
      </h2>

      {relevantProducts.map((product) => {
        return (
          <div key={product.id} className="space-y-2">
            <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {product.name}
            </h3>
            <div className="space-y-1.5">
              {product.addons.map((addon) => {
                const selected = getSelected(addon.id);
                const isChecked = !!selected;
                return (
                  <div
                    key={addon.id}
                    className={cn(
                      "rounded-md border p-3 transition-all duration-150",
                      isChecked
                        ? "border-foreground bg-foreground/[0.03]"
                        : "border-border"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => onToggleAddon(addon.id)}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{addon.name}</span>
                          <span className="text-sm text-muted-foreground font-mono">
                            ${addon.base_price.toFixed(2)}/mo
                            {addon.unit_label && ` per ${addon.unit_label}`}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {addon.description}
                        </p>
                      </div>
                    </div>

                    {isChecked && (
                      <div className="ml-7 mt-2 space-y-2">
                        {addon.has_quantity && (
                          <div className="w-20">
                            <Label className="text-[11px] text-muted-foreground">
                              Qty
                            </Label>
                            <Input
                              type="number"
                              min="1"
                              value={selected?.quantity ?? 1}
                              onChange={(e) =>
                                onAddonQuantityChange(
                                  addon.id,
                                  Math.max(1, parseInt(e.target.value) || 1)
                                )
                              }
                              className="h-8 text-sm font-mono"
                            />
                          </div>
                        )}
                        <PriceEditor
                          basePrice={addon.base_price}
                          priceOverride={selected?.price_override}
                          discount={selected?.discount}
                          onPriceOverrideChange={(v) =>
                            onAddonPriceOverrideChange(addon.id, v)
                          }
                          onDiscountChange={(d) =>
                            onAddonDiscountChange(addon.id, d)
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
