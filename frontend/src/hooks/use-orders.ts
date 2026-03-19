import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { OrderSummary } from "@/lib/types";

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => apiFetch<OrderSummary[]>("/api/v1/orders"),
  });
}
