export interface Product {
  id: string;
  name: string;
  description: string;
  plans: Plan[];
  addons: Addon[];
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  base_price: number;
  billing_unit: string;
}

export interface Addon {
  id: string;
  name: string;
  description: string;
  base_price: number;
  billing_unit: string;
  unit_label: string | null;
  has_quantity: boolean;
}

export interface Discount {
  type: "percentage" | "fixed";
  value: number;
}

export interface SelectedPlan {
  plan_id: string;
  product_id: string;
  price_override?: number;
  discount?: Discount;
}

export interface SelectedAddon {
  addon_id: string;
  quantity: number;
  price_override?: number;
  discount?: Discount;
}

export interface OrderFormState {
  customer_name: string;
  start_date: string;
  contract_months: number;
  plans: SelectedPlan[];
  addons: SelectedAddon[];
}

// Price calculation response
export interface DiscountDetail {
  type: string;
  value: number;
  amount: number;
}

export interface PlanPriceDetail {
  name: string;
  product_name: string;
  base_price: number;
  effective_price: number;
  discount: DiscountDetail | null;
  monthly_cost: number;
  total_cost: number;
}

export interface AddonPriceDetail {
  name: string;
  unit_price: number;
  quantity: number;
  discount: DiscountDetail | null;
  monthly_cost: number;
  total_cost: number;
}

export interface PriceSummary {
  monthly_total: number;
  contract_total: number;
  contract_months: number;
}

export interface CalculatePriceResponse {
  plans: PlanPriceDetail[];
  addons: AddonPriceDetail[];
  summary: PriceSummary;
}

// Order list response
export interface OrderPlanItem {
  id: string;
  plan_id: string;
  plan_name: string;
  product_name: string;
  price_at_purchase: number;
  override_price: number | null;
  discount_type: string | null;
  discount_value: number | null;
}

export interface OrderAddonItem {
  id: string;
  addon_id: string;
  addon_name: string;
  base_price: number;
  quantity: number;
  override_price: number | null;
  discount_type: string | null;
  discount_value: number | null;
}

export interface OrderSummary {
  id: string;
  customer_name: string;
  start_date: string;
  contract_months: number;
  end_date: string;
  billing_frequency: string;
  status: string;
  plans: OrderPlanItem[];
  addons: OrderAddonItem[];
}
