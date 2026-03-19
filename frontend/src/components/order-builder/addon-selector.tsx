"use client";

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
      <label className="text-[13px] font-medium text-[#888] mb-3 block">
        Addons
      </label>
      <div className="space-y-6">
        {products.map((product) => {
          if (product.addons.length === 0) return null;
          return (
            <div key={product.id}>
              <div className="text-[12px] font-medium text-[#555] uppercase tracking-wider mb-2">
                {product.name}
              </div>
              <div className="grid grid-cols-1 gap-2">
                {product.addons.map((addon) => {
                  const checked = isChecked(addon.id);
                  const selected = getSelected(addon.id);
                  return (
                    <div key={addon.id}>
                      <div
                        className={cn(
                          "group relative flex items-center px-4 py-3 rounded-lg border cursor-pointer transition-all duration-150",
                          checked
                            ? "border-[#ededed] bg-[#0a0a0a]"
                            : "border-[#222] bg-[#0a0a0a] hover:border-[#444] hover:bg-[#111]"
                        )}
                        onClick={() => onToggleAddon(addon.id)}
                      >
                        {/* Checkbox */}
                        <div className="mr-3 shrink-0">
                          <div
                            className={cn(
                              "w-4 h-4 rounded border-[1.5px] transition-all flex items-center justify-center",
                              checked
                                ? "border-white bg-white"
                                : "border-[#444] group-hover:border-[#666]"
                            )}
                          >
                            {checked && (
                              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                <path
                                  d="M2 5L4 7L8 3"
                                  stroke="black"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[14px] font-medium text-[#ededed]">
                            {addon.name}
                          </div>
                          <div className="text-[13px] text-[#666]">
                            {addon.description}
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <span className="text-[14px] font-mono font-medium text-[#ededed]">
                            ${addon.base_price.toFixed(2)}
                          </span>
                          <span className="text-[12px] text-[#555]">
                            /mo{addon.unit_label ? ` · ${addon.unit_label}` : ""}
                          </span>
                        </div>
                      </div>

                      {/* Expanded controls */}
                      {checked && (
                        <div className="mt-2 ml-7 pl-4 border-l-2 border-[#222] py-2">
                          <div
                            className="flex items-end gap-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {addon.has_quantity && (
                              <div className="w-16">
                                <label className="text-[11px] text-[#555] block mb-1">
                                  Qty
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  value={selected?.quantity ?? 1}
                                  onChange={(e) =>
                                    onAddonQuantityChange(
                                      addon.id,
                                      Math.max(1, parseInt(e.target.value) || 1)
                                    )
                                  }
                                  className="w-full h-8 px-2 text-[13px] font-mono text-white bg-[#0a0a0a] border border-[#222] rounded-md focus:outline-none focus:border-[#444] transition-colors"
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
    </section>
  );
}
