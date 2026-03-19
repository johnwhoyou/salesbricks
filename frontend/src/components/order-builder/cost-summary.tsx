"use client";

import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { CalculatePriceResponse } from "@/lib/types";

interface CostSummaryProps {
  data: CalculatePriceResponse | undefined;
  isLoading: boolean;
  contractMonths: number;
}

export function CostSummary({ data, isLoading, contractMonths }: CostSummaryProps) {
  if (!data) {
    return (
      <Card className="p-6">
        <h2 className="text-sm font-medium text-foreground mb-4">Cost Summary</h2>
        <p className="text-sm text-muted-foreground">
          Select a plan to see pricing.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-sm font-medium text-foreground mb-4">Cost Summary</h2>

      {isLoading && (
        <div className="text-xs text-muted-foreground mb-2">Updating...</div>
      )}

      {/* Plan */}
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>{data.plan.name}</span>
          <span>${data.plan.monthly_cost.toFixed(2)}/mo</span>
        </div>
        {data.plan.effective_price !== data.plan.base_price && (
          <div className="text-xs text-muted-foreground">
            Base: ${data.plan.base_price.toFixed(2)} → ${data.plan.effective_price.toFixed(2)}
          </div>
        )}
        {data.plan.discount && (
          <div className="text-xs text-muted-foreground">
            Discount: {data.plan.discount.type === "percentage"
              ? `${data.plan.discount.value}%`
              : `$${data.plan.discount.value.toFixed(2)}`}
            {" "}(-${data.plan.discount.amount.toFixed(2)})
          </div>
        )}
      </div>

      {/* Addons */}
      {data.addons.length > 0 && (
        <>
          <Separator className="my-3" />
          <div className="space-y-2">
            {data.addons.map((addon, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>
                    {addon.name}
                    {addon.quantity > 1 && ` × ${addon.quantity}`}
                  </span>
                  <span>${addon.monthly_cost.toFixed(2)}/mo</span>
                </div>
                {addon.discount && (
                  <div className="text-xs text-muted-foreground">
                    Discount: {addon.discount.type === "percentage"
                      ? `${addon.discount.value}%`
                      : `$${addon.discount.value.toFixed(2)}`}
                    {" "}(-${addon.discount.amount.toFixed(2)})
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Totals */}
      <Separator className="my-3" />
      <div className="space-y-1">
        <div className="flex justify-between text-sm font-medium">
          <span>Monthly Total</span>
          <span>${data.summary.monthly_total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm font-medium">
          <span>Contract Total ({contractMonths}mo)</span>
          <span>${data.summary.contract_total.toFixed(2)}</span>
        </div>
      </div>
    </Card>
  );
}
