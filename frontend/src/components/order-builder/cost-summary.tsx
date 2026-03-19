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
      <label className="text-[13px] font-medium text-[#888] mb-5 block">
        Summary
      </label>

      {!data ? (
        <div className="flex-1 flex items-start">
          <p className="text-[14px] text-[#444]">
            Select a plan to see pricing.
          </p>
        </div>
      ) : (
        <div className="flex-1 space-y-4">
          {/* Plan */}
          <div className="p-3 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a]">
            <div className="flex justify-between items-baseline">
              <span className="text-[14px] font-medium text-[#ededed]">
                {data.plan.name}
              </span>
              <span className="text-[14px] font-mono font-medium text-white">
                ${data.plan.monthly_cost.toFixed(2)}
              </span>
            </div>
            {data.plan.effective_price !== data.plan.base_price && (
              <div className="text-[12px] text-[#555] mt-1">
                <span className="line-through">${data.plan.base_price.toFixed(2)}</span>
                <span className="mx-1">→</span>
                <span>${data.plan.effective_price.toFixed(2)}</span>
              </div>
            )}
            {data.plan.discount && (
              <div className="text-[12px] mt-0.5">
                <span className="text-[#555]">
                  {data.plan.discount.type === "percentage"
                    ? `${data.plan.discount.value}% off`
                    : `$${data.plan.discount.value.toFixed(2)} off`}
                </span>
                <span className="text-emerald-400 ml-1">
                  −${data.plan.discount.amount.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Addons */}
          {data.addons.length > 0 && (
            <div className="space-y-2">
              {data.addons.map((addon, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-[#0a0a0a] border border-[#1a1a1a]"
                >
                  <div className="flex justify-between items-baseline">
                    <span className="text-[13px] text-[#ccc]">
                      {addon.name}
                      {addon.quantity > 1 && (
                        <span className="text-[#555]"> × {addon.quantity}</span>
                      )}
                    </span>
                    <span className="text-[13px] font-mono text-[#ccc]">
                      ${addon.monthly_cost.toFixed(2)}
                    </span>
                  </div>
                  {addon.discount && (
                    <div className="text-[12px] mt-0.5">
                      <span className="text-[#555]">
                        {addon.discount.type === "percentage"
                          ? `${addon.discount.value}% off`
                          : `$${addon.discount.value.toFixed(2)} off`}
                      </span>
                      <span className="text-emerald-400 ml-1">
                        −${addon.discount.amount.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          <div className="pt-4 border-t border-[#222] space-y-2">
            <div className="flex justify-between">
              <span className="text-[13px] text-[#666]">Monthly</span>
              <span className="text-[15px] font-mono font-medium text-white">
                ${data.summary.monthly_total.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[13px] text-[#666]">
                Total ({contractMonths}mo)
              </span>
              <span className="text-[18px] font-mono font-semibold text-white tracking-tight">
                ${data.summary.contract_total.toFixed(2)}
              </span>
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border border-[#333] border-t-[#888] rounded-full animate-spin" />
              <span className="text-[12px] text-[#555]">Calculating...</span>
            </div>
          )}
        </div>
      )}

      {/* Submit */}
      <div className="mt-6">
        <button
          onClick={onSubmit}
          disabled={!canSubmit}
          className="w-full h-10 rounded-lg bg-white text-black text-[14px] font-medium transition-all hover:bg-[#ccc] active:scale-[0.98] disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-white"
        >
          Create Order
        </button>
      </div>
    </div>
  );
}
