import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useDebounce } from "./use-debounce";
import type { CalculatePriceResponse, OrderFormState } from "@/lib/types";

export function useCalculatePrice(form: OrderFormState) {
  const debounced = useDebounce(form, 300);
  const enabled = debounced.plans.length > 0 && debounced.contract_months > 0;

  return useQuery({
    queryKey: ["calculate-price", debounced],
    queryFn: () =>
      apiFetch<CalculatePriceResponse>("/api/v1/calculate-price", {
        method: "POST",
        body: JSON.stringify({
          plans: debounced.plans.map((p) => ({
            plan_id: p.plan_id,
            price_override: p.price_override,
            discount: p.discount,
          })),
          contract_months: debounced.contract_months,
          addons: debounced.addons,
        }),
      }),
    enabled,
    staleTime: 0,
  });
}
