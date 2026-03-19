"use client";

import type { CalculatePriceResponse } from "@/lib/types";

interface CostSummaryProps {
  data: CalculatePriceResponse | undefined;
  isLoading: boolean;
  contractMonths: number;
  canSubmit: boolean;
  onSubmit: () => void;
}

export function CostSummary({
  data,
  isLoading,
  contractMonths,
  canSubmit,
  onSubmit,
}: CostSummaryProps) {
  return (
    <div className="p-6 flex flex-col h-full">
      <label className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground mb-5 block">
        Summary
      </label>

      {!data ? (
        <div className="flex-1 flex items-start">
          <p className="text-[14px] text-muted-foreground">
            Select a plan to see pricing.
          </p>
        </div>
      ) : (
        <div className="flex-1 space-y-4">
          {/* Plans */}
          <div className="space-y-2">
            {data.plans.map((plan, i) => (
              <div key={i} className="p-3 rounded-lg bg-card border border-border">
                <div className="flex justify-between items-baseline">
                  <span className="text-[13px] font-medium text-foreground">
                    {plan.name}
                  </span>
                  <span className="font-mono text-[13px] font-medium text-foreground">
                    ${plan.monthly_cost.toFixed(2)}
                  </span>
                </div>
                {plan.effective_price !== plan.base_price && (
                  <div className="text-[11px] text-muted-foreground mt-1">
                    <span className="line-through">${plan.base_price.toFixed(2)}</span>
                    <span className="mx-1">→</span>
                    <span>${plan.effective_price.toFixed(2)}</span>
                  </div>
                )}
                {plan.discount && (
                  <div className="text-[11px] mt-0.5">
                    <span className="text-muted-foreground">
                      {plan.discount.type === "percentage"
                        ? `${plan.discount.value}% off`
                        : `$${plan.discount.value.toFixed(2)} off`}
                    </span>
                    <span className="text-emerald-600 ml-1">
                      −${plan.discount.amount.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Addons */}
          {data.addons.length > 0 && (
            <div className="space-y-2">
              {data.addons.map((addon, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-card border border-border"
                >
                  <div className="flex justify-between items-baseline">
                    <span className="text-[13px] text-foreground">
                      {addon.name}
                      {addon.quantity > 1 && (
                        <span className="text-muted-foreground"> × {addon.quantity}</span>
                      )}
                    </span>
                    <span className="font-mono text-[12px] text-muted-foreground">
                      ${addon.monthly_cost.toFixed(2)}
                    </span>
                  </div>
                  {addon.discount && (
                    <div className="text-[11px] mt-0.5">
                      <span className="text-muted-foreground">
                        {addon.discount.type === "percentage"
                          ? `${addon.discount.value}% off`
                          : `$${addon.discount.value.toFixed(2)} off`}
                      </span>
                      <span className="text-emerald-600 ml-1">
                        −${addon.discount.amount.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          <div className="pt-4 space-y-2">
            <div className="border-t border-dashed border-border" />
            <div className="flex justify-between pt-2">
              <span className="text-[13px] font-medium text-foreground">Monthly</span>
              <span className="font-mono text-[15px] font-semibold text-foreground">
                ${data.summary.monthly_total.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[12px] text-muted-foreground">
                Total ({contractMonths}mo)
              </span>
              <span className="font-mono text-[12px] text-muted-foreground">
                ${data.summary.contract_total.toFixed(2)}
              </span>
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border border-border border-t-muted-foreground rounded-full animate-spin" />
              <span className="text-[12px] text-muted-foreground">Calculating...</span>
            </div>
          )}
        </div>
      )}

      {/* Submit */}
      <div className="mt-6">
        <button
          onClick={onSubmit}
          disabled={!canSubmit}
          className="w-full h-10 rounded-lg bg-foreground text-primary-foreground text-[14px] font-medium transition-all hover:opacity-85 active:scale-[0.98] disabled:opacity-20 disabled:cursor-not-allowed"
        >
          Create Order
        </button>
      </div>
    </div>
  );
}
