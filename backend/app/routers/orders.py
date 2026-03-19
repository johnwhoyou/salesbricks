from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from dateutil.relativedelta import relativedelta
from app.db import get_db
from app.models import Order, OrderAddon, Plan
from app.schemas.order import (
    CreateOrderRequest,
    OrderResponse,
    OrderAddonResponse,
)

router = APIRouter(prefix="/api/v1", tags=["orders"])


def _to_order_response(order: Order) -> OrderResponse:
    addon_resps = [
        OrderAddonResponse(
            id=oa.id,
            addon_id=oa.addon_id,
            addon_name=oa.addon.name,
            base_price=float(oa.addon.base_price),
            quantity=oa.quantity,
            override_price=float(oa.override_price) if oa.override_price else None,
            discount_type=oa.discount_type,
            discount_value=float(oa.discount_value) if oa.discount_value else None,
        )
        for oa in order.addons
    ]
    return OrderResponse(
        id=order.id,
        customer_name=order.customer_name,
        start_date=order.start_date,
        contract_months=order.contract_months,
        end_date=order.end_date,
        billing_frequency=order.billing_frequency,
        status=order.status,
        plan_id=order.plan_id,
        plan_name=order.plan.name,
        price_at_purchase=float(order.price_at_purchase),
        plan_price_override=float(order.plan_price_override) if order.plan_price_override else None,
        plan_discount_type=order.plan_discount_type,
        plan_discount_value=float(order.plan_discount_value) if order.plan_discount_value else None,
        addons=addon_resps,
    )


def _load_order(db: Session, order_id: UUID) -> Order:
    order = (
        db.query(Order)
        .options(
            joinedload(Order.plan),
            joinedload(Order.addons).joinedload(OrderAddon.addon),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.post("/orders", response_model=OrderResponse, status_code=201)
def create_order(req: CreateOrderRequest, db: Session = Depends(get_db)):
    plan = db.query(Plan).filter(Plan.id == req.plan_id).one()

    end_date = req.start_date + relativedelta(months=req.contract_months)
    order = Order(
        customer_name=req.customer_name,
        start_date=req.start_date,
        contract_months=req.contract_months,
        end_date=end_date,
        billing_frequency=req.billing_frequency,
        plan_id=req.plan_id,
        price_at_purchase=float(plan.base_price),
        plan_price_override=req.plan_price_override,
        plan_discount_type=req.plan_discount_type,
        plan_discount_value=req.plan_discount_value,
    )
    db.add(order)
    db.flush()

    for addon_input in req.addons:
        order_addon = OrderAddon(
            order_id=order.id,
            addon_id=addon_input.addon_id,
            quantity=addon_input.quantity,
            override_price=addon_input.override_price,
            discount_type=addon_input.discount_type,
            discount_value=addon_input.discount_value,
        )
        db.add(order_addon)

    db.commit()
    order = _load_order(db, order.id)
    return _to_order_response(order)


@router.get("/orders/{order_id}", response_model=OrderResponse)
def get_order(order_id: UUID, db: Session = Depends(get_db)):
    order = _load_order(db, order_id)
    return _to_order_response(order)


@router.put("/orders/{order_id}", response_model=OrderResponse)
def update_order(order_id: UUID, req: CreateOrderRequest, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    plan = db.query(Plan).filter(Plan.id == req.plan_id).one()

    order.customer_name = req.customer_name
    order.start_date = req.start_date
    order.contract_months = req.contract_months
    order.end_date = req.start_date + relativedelta(months=req.contract_months)
    order.billing_frequency = req.billing_frequency
    order.plan_id = req.plan_id
    order.price_at_purchase = float(plan.base_price)
    order.plan_price_override = req.plan_price_override
    order.plan_discount_type = req.plan_discount_type
    order.plan_discount_value = req.plan_discount_value

    db.query(OrderAddon).filter(OrderAddon.order_id == order.id).delete()
    for addon_input in req.addons:
        order_addon = OrderAddon(
            order_id=order.id,
            addon_id=addon_input.addon_id,
            quantity=addon_input.quantity,
            override_price=addon_input.override_price,
            discount_type=addon_input.discount_type,
            discount_value=addon_input.discount_value,
        )
        db.add(order_addon)

    db.commit()
    order = _load_order(db, order.id)
    return _to_order_response(order)
