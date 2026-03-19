import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useDebounce } from "./use-debounce";
import type { CalculatePriceResponse, OrderFormState } from "@/lib/types";

export function useCalculatePrice(form: OrderFormState) {
  const debouncedForm = useDebounce(form, 300);
  const selectedPlans = Object.values(debouncedForm.plans);
  const enabled = selectedPlans.length > 0 && debouncedForm.contract_months > 0;

  return useQuery({
    queryKey: ["calculate-price", debouncedForm.plans, debouncedForm.contract_months, debouncedForm.addons],
    queryFn: () =>
      apiFetch<CalculatePriceResponse>("/api/v1/calculate-price", {
        method: "POST",
        body: JSON.stringify({
          plans: selectedPlans.map((p) => ({
            plan_id: p.plan_id,
            price_override: p.price_override,
            discount: p.discount,
          })),
          contract_months: debouncedForm.contract_months,
          addons: debouncedForm.addons,
        }),
      }),
    enabled,
    staleTime: 0,
  });
}
