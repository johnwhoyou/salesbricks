"use client";

import { useState, useCallback, useMemo } from "react";
import { CustomerInfo } from "./customer-info";
import { PlanSelector } from "./plan-selector";
import { AddonSelector } from "./addon-selector";
import { CostSummary } from "./cost-summary";
import { useProducts } from "@/hooks/use-products";
import { useCalculatePrice } from "@/hooks/use-calculate-price";
import type { OrderFormState, SelectedAddon, SelectedPlan, Discount } from "@/lib/types";
import { apiFetch } from "@/lib/api";

const initialState: OrderFormState = {
  customer_name: "",
  start_date: new Date().toISOString().split("T")[0],
  contract_months: 12,
  plans: {},
  addons: [],
};

export function OrderBuilder() {
  const [form, setForm] = useState<OrderFormState>(initialState);
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: priceData, isLoading: priceLoading } = useCalculatePrice(form);

  const updateForm = useCallback(
    (updates: Partial<OrderFormState>) =>
      setForm((prev) => ({ ...prev, ...updates })),
    []
  );

  // Plan selection: one plan per product, keyed by product_id
  const selectPlan = useCallback((productId: string, planId: string) => {
    setForm((prev) => {
      const oldPlan = prev.plans[productId];
      const isDeselect = oldPlan?.plan_id === planId;

      const newPlans = { ...prev.plans };
      if (isDeselect) {
        delete newPlans[productId];
      } else {
        newPlans[productId] = { plan_id: planId };
      }

      // Remove addons for deselected product
      const selectedProductIds = new Set(Object.keys(newPlans));
      const newAddons = products
        ? prev.addons.filter((a) => {
            const addonProduct = products.find((p) =>
              p.addons.some((ad) => ad.id === a.addon_id)
            );
            return addonProduct && selectedProductIds.has(addonProduct.id);
          })
        : prev.addons;

      return { ...prev, plans: newPlans, addons: newAddons };
    });
  }, [products]);

  const updatePlanOverride = useCallback((productId: string, priceOverride: number | undefined) => {
    setForm((prev) => {
      const plan = prev.plans[productId];
      if (!plan) return prev;
      return {
        ...prev,
        plans: { ...prev.plans, [productId]: { ...plan, price_override: priceOverride } },
      };
    });
  }, []);

  const updatePlanDiscount = useCallback((productId: string, discount: Discount | undefined) => {
    setForm((prev) => {
      const plan = prev.plans[productId];
      if (!plan) return prev;
      return {
        ...prev,
        plans: { ...prev.plans, [productId]: { ...plan, discount } },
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

  const selectedPlanIds = useMemo(
    () => Object.values(form.plans).map((p) => p.plan_id),
    [form.plans]
  );

  const handleSubmit = async () => {
    const planEntries = Object.values(form.plans);
    if (planEntries.length === 0 || !form.customer_name) return;
    try {
      await apiFetch("/api/v1/orders", {
        method: "POST",
        body: JSON.stringify({
          customer_name: form.customer_name,
          start_date: form.start_date,
          contract_months: form.contract_months,
          plans: planEntries.map((p) => ({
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
      alert("Order created successfully!");
      setForm(initialState);
    } catch {
      alert("Failed to create order.");
    }
  };

  if (productsLoading || !products) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-border border-t-muted-foreground rounded-full animate-spin" />
          <span className="text-[13px] text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  const canSubmit = Object.keys(form.plans).length > 0 && !!form.customer_name.trim();

  return (
    <div className="flex-1 flex min-h-0">
      {/* Left — builder */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[680px] mx-auto px-6 py-8 space-y-8">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-foreground mb-1">
              New Order
            </h1>
            <p className="text-[14px] text-muted-foreground">
              Configure a subscription for your customer.
            </p>
          </div>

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
            onPlanSelect={selectPlan}
            onPlanPriceOverrideChange={updatePlanOverride}
            onPlanDiscountChange={updatePlanDiscount}
          />

          <AddonSelector
            products={products}
            selectedPlanIds={selectedPlanIds}
            selectedAddons={form.addons}
            onToggleAddon={toggleAddon}
            onAddonQuantityChange={(id, qty) =>
              updateAddon(id, { quantity: qty })
            }
            onAddonPriceOverrideChange={(id, v) =>
              updateAddon(id, { price_override: v })
            }
            onAddonDiscountChange={(id, d) => updateAddon(id, { discount: d })}
          />
        </div>
      </div>

      {/* Right — summary panel */}
      <div className="w-[360px] shrink-0 border-l border-border overflow-y-auto">
        <div className="sticky top-0">
          <CostSummary
            data={priceData}
            isLoading={priceLoading}
            contractMonths={form.contract_months}
            canSubmit={canSubmit}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}
