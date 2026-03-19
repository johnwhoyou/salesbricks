from uuid import UUID
from pydantic import BaseModel, Field


class DiscountInput(BaseModel):
    type: str = Field(pattern="^(percentage|fixed)$")
    value: float = Field(ge=0)


class AddonInput(BaseModel):
    addon_id: UUID
    quantity: int = Field(default=1, ge=1)
    price_override: float | None = None
    discount: DiscountInput | None = None


class CalculatePriceRequest(BaseModel):
    plan_id: UUID
    plan_price_override: float | None = None
    contract_months: int = Field(ge=1)
    plan_discount: DiscountInput | None = None
    addons: list[AddonInput] = []


class DiscountDetail(BaseModel):
    type: str
    value: float
    amount: float


class PlanPriceDetail(BaseModel):
    name: str
    base_price: float
    effective_price: float
    discount: DiscountDetail | None = None
    monthly_cost: float
    total_cost: float


class AddonPriceDetail(BaseModel):
    name: str
    unit_price: float
    quantity: int
    discount: DiscountDetail | None = None
    monthly_cost: float
    total_cost: float


class PriceSummary(BaseModel):
    monthly_total: float
    contract_total: float
    contract_months: int


class CalculatePriceResponse(BaseModel):
    plan: PlanPriceDetail
    addons: list[AddonPriceDetail]
    summary: PriceSummary
