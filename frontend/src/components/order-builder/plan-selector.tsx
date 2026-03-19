"use client";

import { Card } from "@/components/ui/card";
import { PriceEditor } from "./price-editor";
import type { Product, SelectedPlan, Discount } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PlanSelectorProps {
  products: Product[];
  selectedPlans: SelectedPlan[];
  onPlanToggle: (planId: string, productId: string) => void;
  onPlanPriceOverrideChange: (planId: string, value: number | undefined) => void;
  onPlanDiscountChange: (planId: string, discount: Discount | undefined) => void;
}

export function PlanSelector({
  products,
  selectedPlans,
  onPlanToggle,
  onPlanPriceOverrideChange,
  onPlanDiscountChange,
}: PlanSelectorProps) {
  const getSelectedForProduct = (productId: string) =>
    selectedPlans.find((p) => p.product_id === productId);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Select Plans
        </h2>
        {selectedPlans.length > 0 && (
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-foreground text-background text-[10px] font-semibold">
            {selectedPlans.length}
          </span>
        )}
      </div>

      {products.map((product) => {
        const selected = getSelectedForProduct(product.id);
        const selectedPlanData = selected
          ? product.plans.find((p) => p.id === selected.plan_id)
          : null;

        return (
          <div key={product.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {product.name}
              </h3>
              <span className="text-[11px] text-muted-foreground font-mono">
                {selected ? `${selectedPlanData?.name} selected` : "None selected"}
              </span>
            </div>
            <div
              className={cn(
                "grid gap-2",
                product.plans.length === 2
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-3"
              )}
            >
              {product.plans.map((plan) => {
                const isSelected = selected?.plan_id === plan.id;
                return (
                  <Card
                    key={plan.id}
                    className={cn(
                      "p-3 cursor-pointer transition-all duration-150",
                      isSelected
                        ? "border-foreground bg-foreground/[0.03] border-l-[3px] pl-[11px]"
                        : "border-border hover:border-muted-foreground/30"
                    )}
                    onClick={() => onPlanToggle(plan.id, product.id)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{plan.name}</span>
                      <span className="text-sm text-muted-foreground font-mono">
                        ${plan.base_price.toFixed(2)}/mo
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {plan.description}
                    </p>
                  </Card>
                );
              })}
            </div>

            {selectedPlanData && selected && (
              <PriceEditor
                basePrice={selectedPlanData.base_price}
                priceOverride={selected.price_override}
                discount={selected.discount}
                onPriceOverrideChange={(v) =>
                  onPlanPriceOverrideChange(selected.plan_id, v)
                }
                onDiscountChange={(d) =>
                  onPlanDiscountChange(selected.plan_id, d)
                }
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
