"use client";

import { PriceEditor } from "./price-editor";
import type { Product, Discount } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PlanSelectorProps {
  products: Product[];
  selectedPlanId: string | null;
  planPriceOverride?: number;
  planDiscount?: Discount;
  onPlanSelect: (planId: string) => void;
  onPlanPriceOverrideChange: (value: number | undefined) => void;
  onPlanDiscountChange: (discount: Discount | undefined) => void;
}

export function PlanSelector({
  products,
  selectedPlanId,
  planPriceOverride,
  planDiscount,
  onPlanSelect,
  onPlanPriceOverrideChange,
  onPlanDiscountChange,
}: PlanSelectorProps) {
  return (
    <section>
      <label className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground mb-3 block">
        Plan
      </label>
      <div className="space-y-6">
        {products.map((product) => (
          <div key={product.id}>
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest mb-2">
              {product.name}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {product.plans.map((plan) => {
                const isSelected = plan.id === selectedPlanId;
                return (
                  <div key={plan.id}>
                    <div
                      className={cn(
                        "group relative flex items-center px-4 py-3 rounded-lg cursor-pointer transition-colors",
                        isSelected
                          ? "border border-foreground bg-foreground/[0.03] border-l-[3px]"
                          : "border border-border bg-card hover:border-muted-foreground/30"
                      )}
                      onClick={() => onPlanSelect(plan.id)}
                    >
                      {/* Radio */}
                      <div className="mr-3 shrink-0">
                        <div
                          className={cn(
                            "w-4 h-4 rounded-full border-[1.5px] transition-all flex items-center justify-center",
                            isSelected
                              ? "border-foreground bg-foreground"
                              : "border-border group-hover:border-muted-foreground/50"
                          )}
                        >
                          {isSelected && (
                            <div className="w-[6px] h-[6px] rounded-full bg-primary-foreground" />
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium text-foreground">
                          {plan.name}
                        </div>
                        <div className="text-[13px] text-muted-foreground">
                          {plan.description}
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <span className="font-mono text-[12px] text-muted-foreground">
                          ${plan.base_price.toFixed(2)}
                        </span>
                        <span className="text-[12px] text-muted-foreground">/mo</span>
                      </div>
                    </div>

                    {/* Inline price editor */}
                    {isSelected && (
                      <div className="mt-2 ml-7 pl-4 border-l-2 border-border py-2">
                        <PriceEditor
                          basePrice={plan.base_price}
                          priceOverride={planPriceOverride}
                          discount={planDiscount}
                          onPriceOverrideChange={onPlanPriceOverrideChange}
                          onDiscountChange={onPlanDiscountChange}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
