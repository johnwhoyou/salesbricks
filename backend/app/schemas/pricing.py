from uuid import UUID
from pydantic import BaseModel, Field


class DiscountInput(BaseModel):
    type: str = Field(pattern="^(percentage|fixed)$")
    value: float = Field(ge=0)


class PlanInput(BaseModel):
    plan_id: UUID
    price_override: float | None = None
    discount: DiscountInput | None = None


class AddonInput(BaseModel):
    addon_id: UUID
    quantity: int = Field(default=1, ge=1)
    price_override: float | None = None
    discount: DiscountInput | None = None


class CalculatePriceRequest(BaseModel):
    plans: list[PlanInput] = Field(min_length=1)
    contract_months: int = Field(ge=1)
    addons: list[AddonInput] = []


class DiscountDetail(BaseModel):
    type: str
    value: float
    amount: float


class PlanPriceDetail(BaseModel):
    name: str
    product_name: str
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
    plans: list[PlanPriceDetail]
    addons: list[AddonPriceDetail]
    summary: PriceSummary
