from uuid import UUID
from datetime import date
from pydantic import BaseModel, Field


class OrderAddonInput(BaseModel):
    addon_id: UUID
    quantity: int = Field(default=1, ge=1)
    override_price: float | None = None
    discount_type: str | None = Field(default=None, pattern="^(percentage|fixed)$")
    discount_value: float | None = Field(default=None, ge=0)


class CreateOrderRequest(BaseModel):
    customer_name: str = Field(min_length=1)
    start_date: date
    contract_months: int = Field(ge=1)
    billing_frequency: str = "monthly"
    plan_id: UUID
    plan_price_override: float | None = None
    plan_discount_type: str | None = Field(default=None, pattern="^(percentage|fixed)$")
    plan_discount_value: float | None = Field(default=None, ge=0)
    addons: list[OrderAddonInput] = []


class OrderAddonResponse(BaseModel):
    id: UUID
    addon_id: UUID
    addon_name: str
    base_price: float
    quantity: int
    override_price: float | None
    discount_type: str | None
    discount_value: float | None

    model_config = {"from_attributes": True}


class OrderResponse(BaseModel):
    id: UUID
    customer_name: str
    start_date: date
    contract_months: int
    end_date: date
    billing_frequency: str
    status: str
    plan_id: UUID
    plan_name: str
    price_at_purchase: float
    plan_price_override: float | None
    plan_discount_type: str | None
    plan_discount_value: float | None
    addons: list[OrderAddonResponse]

    model_config = {"from_attributes": True}
