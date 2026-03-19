from uuid import UUID
from pydantic import BaseModel


class AddonResponse(BaseModel):
    id: UUID
    name: str
    description: str
    base_price: float
    billing_unit: str
    unit_label: str | None
    has_quantity: bool

    model_config = {"from_attributes": True}


class PlanResponse(BaseModel):
    id: UUID
    name: str
    description: str
    base_price: float
    billing_unit: str

    model_config = {"from_attributes": True}


class ProductResponse(BaseModel):
    id: UUID
    name: str
    description: str
    plans: list[PlanResponse]
    addons: list[AddonResponse]

    model_config = {"from_attributes": True}
