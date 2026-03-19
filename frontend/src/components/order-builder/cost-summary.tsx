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
    <div className="p-5 flex flex-col h-full">
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-4">
        Summary
      </h2>

      {!data ? (
        <p className="text-[13px] text-muted-foreground">
          Select a plan to see pricing.
        </p>
      ) : (
        <div className="space-y-3 flex-1">
          {/* Plan line */}
          <div>
            <div className="flex justify-between text-[13px]">
              <span className="text-foreground/90 font-medium">{data.plan.name}</span>
              <span className="tabular-nums font-mono text-foreground/80">
                ${data.plan.monthly_cost.toFixed(2)}
              </span>
            </div>
            {data.plan.effective_price !== data.plan.base_price && (
              <div className="text-[11px] text-muted-foreground mt-0.5">
                <span className="line-through">${data.plan.base_price.toFixed(2)}</span>
                {" → "}${data.plan.effective_price.toFixed(2)}
              </div>
            )}
            {data.plan.discount && (
              <div className="text-[11px] text-muted-foreground">
                {data.plan.discount.type === "percentage"
                  ? `${data.plan.discount.value}% off`
                  : `$${data.plan.discount.value.toFixed(2)} off`}
                {" "}
                <span className="text-emerald-600">
                  −${data.plan.discount.amount.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Addon lines */}
          {data.addons.length > 0 && (
            <>
              <div className="h-px bg-border/40" />
              <div className="space-y-2">
                {data.addons.map((addon, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-foreground/80">
                        {addon.name}
                        {addon.quantity > 1 && (
                          <span className="text-muted-foreground"> × {addon.quantity}</span>
                        )}
                      </span>
                      <span className="tabular-nums font-mono text-foreground/80">
                        ${addon.monthly_cost.toFixed(2)}
                      </span>
                    </div>
                    {addon.discount && (
                      <div className="text-[11px] text-muted-foreground">
                        {addon.discount.type === "percentage"
                          ? `${addon.discount.value}% off`
                          : `$${addon.discount.value.toFixed(2)} off`}
                        {" "}
                        <span className="text-emerald-600">
                          −${addon.discount.amount.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Totals */}
          <div className="h-px bg-border/40" />
          <div className="space-y-1">
            <div className="flex justify-between text-[13px]">
              <span className="text-muted-foreground">Monthly</span>
              <span className="tabular-nums font-mono font-medium text-foreground">
                ${data.summary.monthly_total.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-muted-foreground">
                Total ({contractMonths}mo)
              </span>
              <span className="tabular-nums font-mono font-semibold text-foreground">
                ${data.summary.contract_total.toFixed(2)}
              </span>
            </div>
          </div>

          {isLoading && (
            <div className="text-[11px] text-muted-foreground animate-pulse">
              Calculating...
            </div>
          )}
        </div>
      )}

      {/* Submit */}
      <div className="mt-6 pt-4 border-t border-border/40">
        <button
          onClick={onSubmit}
          disabled={!canSubmit}
          className="w-full h-8 rounded-md bg-foreground text-background text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Create Order
        </button>
      </div>
    </div>
  );
}
