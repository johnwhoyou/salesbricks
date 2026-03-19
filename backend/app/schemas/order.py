from uuid import UUID
from datetime import date
from pydantic import BaseModel, Field


class OrderPlanInput(BaseModel):
    plan_id: UUID
    override_price: float | None = None
    discount_type: str | None = Field(default=None, pattern="^(percentage|fixed)$")
    discount_value: float | None = Field(default=None, ge=0)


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
    plans: list[OrderPlanInput] = Field(min_length=1)
    addons: list[OrderAddonInput] = []


class OrderPlanResponse(BaseModel):
    id: UUID
    plan_id: UUID
    plan_name: str
    product_name: str
    base_price: float
    price_at_purchase: float
    override_price: float | None
    discount_type: str | None
    discount_value: float | None

    model_config = {"from_attributes": True}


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
    plans: list[OrderPlanResponse]
    addons: list[OrderAddonResponse]

    model_config = {"from_attributes": True}
