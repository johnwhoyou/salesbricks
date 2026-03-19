import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useDebounce } from "./use-debounce";
import type { CalculatePriceResponse, OrderFormState } from "@/lib/types";

export function useCalculatePrice(form: OrderFormState) {
  const debouncedForm = useDebounce(form, 300);
  const enabled = !!debouncedForm.plan_id && debouncedForm.contract_months > 0;

  return useQuery({
    queryKey: ["calculate-price", debouncedForm.plan_id, debouncedForm.plan_price_override, debouncedForm.plan_discount, debouncedForm.contract_months, debouncedForm.addons],
    queryFn: () =>
      apiFetch<CalculatePriceResponse>("/api/v1/calculate-price", {
        method: "POST",
        body: JSON.stringify({
          plan_id: debouncedForm.plan_id,
          plan_price_override: debouncedForm.plan_price_override,
          contract_months: debouncedForm.contract_months,
          plan_discount: debouncedForm.plan_discount,
          addons: debouncedForm.addons,
        }),
      }),
    enabled,
    staleTime: 0,
  });
}
