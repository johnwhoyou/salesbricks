"use client";

import type { CalculatePriceResponse } from "@/lib/types";

interface CostSummaryProps {
  data: CalculatePriceResponse | undefined;
  isLoading: boolean;
  contractMonths: number;
}

export function CostSummary({ data, isLoading, contractMonths }: CostSummaryProps) {
  if (!data) {
    return (
      <div className="rounded-md border border-border bg-card p-5">
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-4">
          Cost Summary
        </h2>
        <p className="text-sm text-muted-foreground">
          Select a plan to see pricing.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-card p-5">
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-4">
        Cost Summary
      </h2>

      {isLoading && (
        <p className="text-[11px] text-muted-foreground mb-3">Updating...</p>
      )}

      {/* Plans grouped by product */}
      <div className="space-y-1">
        {data.plans.map((plan, i) => (
          <div key={i}>
            {(i === 0 || data.plans[i - 1].product_name !== plan.product_name) && (
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mt-2 first:mt-0">
                {plan.product_name}
              </p>
            )}
            <div className="flex justify-between items-baseline py-1">
              <span className="text-sm">{plan.name}</span>
              <span className="text-sm font-mono font-medium">
                ${plan.monthly_cost.toFixed(2)}/mo
              </span>
            </div>
            {plan.effective_price !== plan.base_price && (
              <p className="text-[11px] text-muted-foreground">
                Base ${plan.base_price.toFixed(2)} → ${plan.effective_price.toFixed(2)}
              </p>
            )}
            {plan.discount && (
              <p className="text-[11px] text-muted-foreground">
                {plan.discount.type === "percentage"
                  ? `${plan.discount.value}% off`
                  : `$${plan.discount.value.toFixed(2)} off`}{" "}
                (-${plan.discount.amount.toFixed(2)})
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Addons */}
      {data.addons.length > 0 && (
        <>
          <div className="my-3 border-t border-dashed border-border" />
          <div className="space-y-1">
            {data.addons.map((addon, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline py-1">
                  <span className="text-sm">
                    {addon.name}
                    {addon.quantity > 1 && (
                      <span className="text-muted-foreground ml-1">× {addon.quantity}</span>
                    )}
                  </span>
                  <span className="text-sm font-mono font-medium">
                    ${addon.monthly_cost.toFixed(2)}/mo
                  </span>
                </div>
                {addon.discount && (
                  <p className="text-[11px] text-muted-foreground">
                    {addon.discount.type === "percentage"
                      ? `${addon.discount.value}% off`
                      : `$${addon.discount.value.toFixed(2)} off`}{" "}
                    (-${addon.discount.amount.toFixed(2)})
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Totals */}
      <div className="my-3 border-t border-dashed border-border" />
      <div className="flex justify-between items-baseline py-1">
        <span className="text-sm font-medium">Monthly</span>
        <span className="text-[15px] font-mono font-semibold">
          ${data.summary.monthly_total.toFixed(2)}
        </span>
      </div>
      <div className="flex justify-between items-baseline py-1">
        <span className="text-xs text-muted-foreground">
          {contractMonths}-month contract
        </span>
        <span className="text-sm font-mono text-muted-foreground font-medium">
          ${data.summary.contract_total.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
