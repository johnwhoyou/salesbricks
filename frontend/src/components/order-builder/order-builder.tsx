"use client";

import { useState, useCallback } from "react";
import { CustomerInfo } from "./customer-info";
import { PlanSelector } from "./plan-selector";
import { AddonSelector } from "./addon-selector";
import { CostSummary } from "./cost-summary";
import { useProducts } from "@/hooks/use-products";
import { useCalculatePrice } from "@/hooks/use-calculate-price";
import type { OrderFormState, SelectedAddon } from "@/lib/types";
import { apiFetch } from "@/lib/api";

const initialState: OrderFormState = {
  customer_name: "",
  start_date: new Date().toISOString().split("T")[0],
  contract_months: 12,
  plan_id: null,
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

  const handleSubmit = async () => {
    if (!form.plan_id || !form.customer_name) return;
    try {
      await apiFetch("/api/v1/orders", {
        method: "POST",
        body: JSON.stringify({
          customer_name: form.customer_name,
          start_date: form.start_date,
          contract_months: form.contract_months,
          plan_id: form.plan_id,
          plan_price_override: form.plan_price_override,
          plan_discount_type: form.plan_discount?.type,
          plan_discount_value: form.plan_discount?.value,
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

  const canSubmit = !!form.plan_id && !!form.customer_name.trim();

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
            selectedPlanId={form.plan_id}
            planPriceOverride={form.plan_price_override}
            planDiscount={form.plan_discount}
            onPlanSelect={(id) => {
              const oldProduct = form.plan_id
                ? products.find((p) => p.plans.some((pl) => pl.id === form.plan_id))
                : null;
              const newProduct = products.find((p) => p.plans.some((pl) => pl.id === id));
              const productChanged = oldProduct?.id !== newProduct?.id;
              updateForm({
                plan_id: id,
                plan_price_override: undefined,
                plan_discount: undefined,
                ...(productChanged ? { addons: [] } : {}),
              });
            }}
            onPlanPriceOverrideChange={(v) =>
              updateForm({ plan_price_override: v })
            }
            onPlanDiscountChange={(d) => updateForm({ plan_discount: d })}
          />

          <AddonSelector
            products={products}
            selectedPlanId={form.plan_id}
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
