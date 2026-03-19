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
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-3">
        Plan
      </h2>
      <div className="rounded-lg border border-border/60 overflow-hidden divide-y divide-border/30">
        {products.map((product) => (
          <div key={product.id}>
            <div className="px-3 py-1.5 bg-muted/40">
              <span className="text-[11px] font-medium text-muted-foreground">
                {product.name}
              </span>
            </div>
            {product.plans.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              return (
                <div key={plan.id}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2 cursor-pointer transition-colors",
                      isSelected ? "bg-primary/[0.04]" : "hover:bg-muted/50"
                    )}
                    onClick={() => onPlanSelect(plan.id)}
                  >
                    <div className="mr-3 shrink-0">
                      <div
                        className={cn(
                          "w-[14px] h-[14px] rounded-full border-[1.5px] transition-colors flex items-center justify-center",
                          isSelected
                            ? "border-foreground bg-foreground"
                            : "border-muted-foreground/30"
                        )}
                      >
                        {isSelected && (
                          <div className="w-[5px] h-[5px] rounded-full bg-background" />
                        )}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[13px] font-medium text-foreground/90">
                        {plan.name}
                      </span>
                      <span className="text-[12px] text-muted-foreground ml-2">
                        {plan.description}
                      </span>
                    </div>
                    <span className="text-[13px] tabular-nums text-muted-foreground ml-4 font-mono">
                      ${plan.base_price.toFixed(2)}
                      <span className="text-[11px] font-sans">/mo</span>
                    </span>
                  </div>

                  {isSelected && (
                    <div className="px-3 py-2.5 bg-primary/[0.02] border-t border-border/20">
                      <div className="pl-[26px]">
                        <PriceEditor
                          basePrice={plan.base_price}
                          priceOverride={planPriceOverride}
                          discount={planDiscount}
                          onPriceOverrideChange={onPlanPriceOverrideChange}
                          onDiscountChange={onPlanDiscountChange}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
