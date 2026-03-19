"use client";

import { Card } from "@/components/ui/card";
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
  const selectedPlan = products
    .flatMap((p) => p.plans)
    .find((p) => p.id === selectedPlanId);

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-medium text-foreground">Select a Plan</h2>
      {products.map((product) => (
        <div key={product.id} className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {product.name}
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {product.plans.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              return (
                <Card
                  key={plan.id}
                  className={cn(
                    "p-3 cursor-pointer transition-colors border",
                    isSelected
                      ? "border-foreground bg-foreground/[0.03]"
                      : "border-border hover:border-foreground/30"
                  )}
                  onClick={() => onPlanSelect(plan.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{plan.name}</span>
                    <span className="text-sm text-muted-foreground">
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
        </div>
      ))}

      {selectedPlan && (
        <div className="pl-1">
          <PriceEditor
            basePrice={selectedPlan.base_price}
            priceOverride={planPriceOverride}
            discount={planDiscount}
            onPriceOverrideChange={onPlanPriceOverrideChange}
            onDiscountChange={onPlanDiscountChange}
          />
        </div>
      )}
    </div>
  );
}
