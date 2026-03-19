"use client";

import { useState, useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CustomerInfo } from "./customer-info";
import { PlanSelector } from "./plan-selector";
import { AddonSelector } from "./addon-selector";
import { CostSummary } from "./cost-summary";
import { RecentOrders } from "./recent-orders";
import { useProducts } from "@/hooks/use-products";
import { useCalculatePrice } from "@/hooks/use-calculate-price";
import type { OrderFormState, SelectedPlan, SelectedAddon, Discount } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

const initialState: OrderFormState = {
  customer_name: "",
  start_date: new Date().toISOString().split("T")[0],
  contract_months: 12,
  plans: [],
  addons: [],
};

export function OrderBuilder() {
  const [form, setForm] = useState<OrderFormState>(initialState);
  const queryClient = useQueryClient();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: priceData, isLoading: priceLoading } = useCalculatePrice(form);

  const updateForm = useCallback(
    (updates: Partial<OrderFormState>) =>
      setForm((prev) => ({ ...prev, ...updates })),
    []
  );

  // Build addon→product lookup for cleanup on plan deselect
  const addonProductMap = useMemo(() => {
    const map = new Map<string, string>();
    if (products) {
      for (const product of products) {
        for (const addon of product.addons) {
          map.set(addon.id, product.id);
        }
      }
    }
    return map;
  }, [products]);

  // Multi-plan toggle: one plan per product
  const togglePlan = useCallback((planId: string, productId: string) => {
    setForm((prev) => {
      const existing = prev.plans.find((p) => p.product_id === productId);
      if (existing?.plan_id === planId) {
        // Deselect — also remove addons for this product
        return {
          ...prev,
          plans: prev.plans.filter((p) => p.product_id !== productId),
          addons: prev.addons.filter((a) => addonProductMap.get(a.addon_id) !== productId),
        };
      }
      // Select or replace within product group
      const filtered = prev.plans.filter((p) => p.product_id !== productId);
      return {
        ...prev,
        plans: [...filtered, { plan_id: planId, product_id: productId }],
      };
    });
  }, [addonProductMap]);

  const updatePlan = useCallback(
    (planId: string, updates: Partial<SelectedPlan>) => {
      setForm((prev) => ({
        ...prev,
        plans: prev.plans.map((p) =>
          p.plan_id === planId ? { ...p, ...updates } : p
        ),
      }));
    },
    []
  );

  const toggleAddon = useCallback((addonId: string) => {
    setForm((prev) => {
      const exists = prev.addons.find((a) => a.addon_id === addonId);
      return {
        ...prev,
        addons: exists
          ? prev.addons.filter((a) => a.addon_id !== addonId)
          : [...prev.addons, { addon_id: addonId, quantity: 1 }],
      };
    });
  }, []);

  const updateAddon = useCallback(
    (addonId: string, updates: Partial<SelectedAddon>) => {
      setForm((prev) => ({
        ...prev,
        addons: prev.addons.map((a) =>
          a.addon_id === addonId ? { ...a, ...updates } : a
        ),
      }));
    },
    []
  );

  const handleSubmit = async () => {
    if (form.plans.length === 0 || !form.customer_name) return;
    try {
      await apiFetch("/api/v1/orders", {
        method: "POST",
        body: JSON.stringify({
          customer_name: form.customer_name,
          start_date: form.start_date,
          contract_months: form.contract_months,
          plans: form.plans.map((p) => ({
            plan_id: p.plan_id,
            override_price: p.price_override,
            discount_type: p.discount?.type,
            discount_value: p.discount?.value,
          })),
          addons: form.addons.map((a) => ({
            addon_id: a.addon_id,
            quantity: a.quantity,
            override_price: a.price_override,
            discount_type: a.discount?.type,
            discount_value: a.discount?.value,
          })),
        }),
      });
      setForm(initialState);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    } catch {
      alert("Failed to create order.");
    }
  };

  if (productsLoading || !products) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-muted-foreground">Loading products...</p>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="flex items-center justify-between px-8 h-[52px] border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-semibold tracking-tight">Salesbrick</span>
          <span className="text-muted-foreground/40 text-lg font-light">/</span>
          <span className="text-[13px] text-muted-foreground">New Order</span>
        </div>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground px-2 py-1 bg-muted rounded">
          Draft
        </span>
      </header>

      {/* Main content */}
      <div className="flex gap-8 max-w-[1200px] mx-auto p-8">
        {/* Left column — form */}
        <div className="flex-1 min-w-0 space-y-8">
          <CustomerInfo
            customerName={form.customer_name}
            startDate={form.start_date}
            contractMonths={form.contract_months}
            onCustomerNameChange={(v) => updateForm({ customer_name: v })}
            onStartDateChange={(v) => updateForm({ start_date: v })}
            onContractMonthsChange={(v) => updateForm({ contract_months: v })}
          />

          <PlanSelector
            products={products}
            selectedPlans={form.plans}
            onPlanToggle={togglePlan}
            onPlanPriceOverrideChange={(planId, v) =>
              updatePlan(planId, { price_override: v })
            }
            onPlanDiscountChange={(planId, d) =>
              updatePlan(planId, { discount: d })
            }
          />

          <AddonSelector
            products={products}
            selectedProductIds={new Set(form.plans.map((p) => p.product_id))}
            selectedAddons={form.addons}
            onToggleAddon={toggleAddon}
            onAddonQuantityChange={(id, qty) =>
              updateAddon(id, { quantity: qty })
            }
            onAddonPriceOverrideChange={(id, v) =>
              updateAddon(id, { price_override: v })
            }
            onAddonDiscountChange={(id, d) =>
              updateAddon(id, { discount: d })
            }
          />

          <Button
            onClick={handleSubmit}
            disabled={form.plans.length === 0 || !form.customer_name}
            className="w-full h-10"
          >
            Create Order
          </Button>

          <RecentOrders />
        </div>

        {/* Right column — cost summary */}
        <div className="w-80 shrink-0">
          <div className="sticky top-8">
            <CostSummary
              data={priceData}
              isLoading={priceLoading}
              contractMonths={form.contract_months}
            />
          </div>
        </div>
      </div>
    </>
  );
}
