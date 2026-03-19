"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PriceEditor } from "./price-editor";
import type { Product, SelectedAddon, Discount } from "@/lib/types";
import { cn } from "@/lib/utils";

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
  const isChecked = (id: string) => selectedAddons.some((a) => a.addon_id === id);
  const getSelected = (id: string) => selectedAddons.find((a) => a.addon_id === id);

  return (
    <section>
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-3">
        Addons
      </h2>
      <div className="rounded-lg border border-border/60 overflow-hidden divide-y divide-border/30">
        {products.map((product) => {
          if (product.addons.length === 0) return null;
          return (
            <div key={product.id}>
              <div className="px-3 py-1.5 bg-muted/40">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {product.name}
                </span>
              </div>
              {product.addons.map((addon) => {
                const checked = isChecked(addon.id);
                const selected = getSelected(addon.id);
                return (
                  <div key={addon.id}>
                    <div
                      className={cn(
                        "flex items-center px-3 py-2 cursor-pointer transition-colors",
                        checked ? "bg-primary/[0.04]" : "hover:bg-muted/50"
                      )}
                      onClick={() => onToggleAddon(addon.id)}
                    >
                      <div className="mr-3 shrink-0">
                        <div
                          className={cn(
                            "w-[14px] h-[14px] rounded-[3px] border-[1.5px] transition-colors flex items-center justify-center",
                            checked
                              ? "border-foreground bg-foreground"
                              : "border-muted-foreground/30"
                          )}
                        >
                          {checked && (
                            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                              <path
                                d="M1.5 4L3.2 5.7L6.5 2.3"
                                stroke="white"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[13px] font-medium text-foreground/90">
                          {addon.name}
                        </span>
                        <span className="text-[12px] text-muted-foreground ml-2">
                          {addon.description}
                        </span>
                      </div>
                      <span className="text-[13px] tabular-nums text-muted-foreground ml-4 font-mono">
                        ${addon.base_price.toFixed(2)}
                        <span className="text-[11px] font-sans">
                          /mo{addon.unit_label ? ` · ${addon.unit_label}` : ""}
                        </span>
                      </span>
                    </div>

                    {checked && (
                      <div className="px-3 py-2.5 bg-primary/[0.02] border-t border-border/20">
                        <div className="pl-[26px] flex items-end gap-2">
                          {addon.has_quantity && (
                            <div className="w-16">
                              <Label className="text-[10px] text-muted-foreground">
                                Qty
                              </Label>
                              <Input
                                type="number"
                                min="1"
                                value={selected?.quantity ?? 1}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  onAddonQuantityChange(
                                    addon.id,
                                    Math.max(1, parseInt(e.target.value) || 1)
                                  );
                                }}
                                onClick={(e) => e.stopPropagation()}
                                className="h-7 text-[13px] bg-background"
                              />
                            </div>
                          )}
                          <div onClick={(e) => e.stopPropagation()}>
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
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
