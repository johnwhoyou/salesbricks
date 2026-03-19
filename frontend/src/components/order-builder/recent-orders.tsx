"use client";

import { useOrders } from "@/hooks/use-orders";
import type { OrderSummary } from "@/lib/types";

export function RecentOrders() {
  const { data: orders, isLoading } = useOrders();

  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Orders
        </h2>
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="space-y-3">
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Orders
        </h2>
        <p className="text-sm text-muted-foreground">No orders yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Orders
      </h2>
      <div className="rounded-md border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left font-medium text-muted-foreground px-4 py-2 text-xs">
                Customer
              </th>
              <th className="text-left font-medium text-muted-foreground px-4 py-2 text-xs">
                Plans
              </th>
              <th className="text-left font-medium text-muted-foreground px-4 py-2 text-xs">
                Start
              </th>
              <th className="text-right font-medium text-muted-foreground px-4 py-2 text-xs">
                Contract
              </th>
              <th className="text-right font-medium text-muted-foreground px-4 py-2 text-xs">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order: OrderSummary) => (
              <tr
                key={order.id}
                className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
              >
                <td className="px-4 py-2.5 font-medium">
                  {order.customer_name}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {order.plans.map((p) => p.plan_name).join(", ")}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground font-mono text-xs">
                  {order.start_date}
                </td>
                <td className="px-4 py-2.5 text-right text-muted-foreground font-mono text-xs">
                  {order.contract_months}mo
                </td>
                <td className="px-4 py-2.5 text-right">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground px-1.5 py-0.5 bg-muted rounded">
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
