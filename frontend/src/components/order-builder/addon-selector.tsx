"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PriceEditor } from "./price-editor";
import type { Product, SelectedAddon, Discount } from "@/lib/types";

interface AddonSelectorProps {
  products: Product[];
  selectedAddons: SelectedAddon[];
  onToggleAddon: (addonId: string) => void;
  onAddonQuantityChange: (addonId: string, quantity: number) => void;
  onAddonPriceOverrideChange: (addonId: string, value: number | undefined) => void;
  onAddonDiscountChange: (addonId: string, discount: Discount | undefined) => void;
}

export function AddonSelector({
  products,
  selectedAddons,
  onToggleAddon,
  onAddonQuantityChange,
  onAddonPriceOverrideChange,
  onAddonDiscountChange,
}: AddonSelectorProps) {
  const getSelected = (addonId: string) =>
    selectedAddons.find((a) => a.addon_id === addonId);

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-medium text-foreground">Addons</h2>
      {products.map((product) => {
        if (product.addons.length === 0) return null;
        return (
          <div key={product.id} className="space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {product.name}
            </h3>
            <div className="space-y-2">
              {product.addons.map((addon) => {
                const selected = getSelected(addon.id);
                const isChecked = !!selected;
                return (
                  <div
                    key={addon.id}
                    className="rounded-md border border-border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => onToggleAddon(addon.id)}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">{addon.name}</span>
                          <span className="text-sm text-muted-foreground">
                            ${addon.base_price.toFixed(2)}/mo
                            {addon.unit_label && ` per ${addon.unit_label}`}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {addon.description}
                        </p>
                      </div>
                    </div>

                    {isChecked && (
                      <div className="ml-7 mt-2 space-y-2">
                        {addon.has_quantity && (
                          <div className="w-24">
                            <Label className="text-xs text-muted-foreground">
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
                              className="h-8 text-sm"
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
