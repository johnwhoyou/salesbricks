from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from dateutil.relativedelta import relativedelta
from app.db import get_db
from app.models import Order, OrderPlan, OrderAddon, Plan
from app.schemas.order import (
    CreateOrderRequest,
    OrderResponse,
    OrderPlanResponse,
    OrderAddonResponse,
)

router = APIRouter(prefix="/api/v1", tags=["orders"])


def _to_response(order: Order) -> OrderResponse:
    return OrderResponse(
        id=order.id,
        customer_name=order.customer_name,
        start_date=order.start_date,
        contract_months=order.contract_months,
        end_date=order.end_date,
        billing_frequency=order.billing_frequency,
        status=order.status,
        plans=[
            OrderPlanResponse(
                id=op.id,
                plan_id=op.plan_id,
                plan_name=op.plan.name,
                product_name=op.plan.product.name,
                price_at_purchase=float(op.price_at_purchase),
                override_price=float(op.override_price) if op.override_price else None,
                discount_type=op.discount_type,
                discount_value=float(op.discount_value) if op.discount_value else None,
            )
            for op in order.plans
        ],
        addons=[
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
        ],
    )


def _load_order(db: Session, order_id: UUID) -> Order:
    order = (
        db.query(Order)
        .options(
            joinedload(Order.plans).joinedload(OrderPlan.plan).joinedload(Plan.product),
            joinedload(Order.addons).joinedload(OrderAddon.addon),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.get("/orders", response_model=list[OrderResponse])
def list_orders(db: Session = Depends(get_db)):
    orders = (
        db.query(Order)
        .options(
            joinedload(Order.plans).joinedload(OrderPlan.plan).joinedload(Plan.product),
            joinedload(Order.addons).joinedload(OrderAddon.addon),
        )
        .order_by(Order.created_at.desc())
        .limit(20)
        .all()
    )
    return [_to_response(o) for o in orders]


@router.post("/orders", response_model=OrderResponse, status_code=201)
def create_order(req: CreateOrderRequest, db: Session = Depends(get_db)):
    end_date = req.start_date + relativedelta(months=req.contract_months)
    order = Order(
        customer_name=req.customer_name,
        start_date=req.start_date,
        contract_months=req.contract_months,
        end_date=end_date,
        billing_frequency=req.billing_frequency,
        status="confirmed",
    )
    db.add(order)
    db.flush()

    for plan_input in req.plans:
        plan = db.query(Plan).filter(Plan.id == plan_input.plan_id).one()
        db.add(
            OrderPlan(
                order_id=order.id,
                plan_id=plan_input.plan_id,
                price_at_purchase=float(plan.base_price),
                override_price=plan_input.override_price,
                discount_type=plan_input.discount_type,
                discount_value=plan_input.discount_value,
            )
        )

    for addon_input in req.addons:
        db.add(
            OrderAddon(
                order_id=order.id,
                addon_id=addon_input.addon_id,
                quantity=addon_input.quantity,
                override_price=addon_input.override_price,
                discount_type=addon_input.discount_type,
                discount_value=addon_input.discount_value,
            )
        )

    db.commit()
    return _to_response(_load_order(db, order.id))


@router.get("/orders/{order_id}", response_model=OrderResponse)
def get_order(order_id: UUID, db: Session = Depends(get_db)):
    return _to_response(_load_order(db, order_id))


@router.put("/orders/{order_id}", response_model=OrderResponse)
def update_order(
    order_id: UUID, req: CreateOrderRequest, db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.customer_name = req.customer_name
    order.start_date = req.start_date
    order.contract_months = req.contract_months
    order.end_date = req.start_date + relativedelta(months=req.contract_months)
    order.billing_frequency = req.billing_frequency

    # Replace plans
    db.query(OrderPlan).filter(OrderPlan.order_id == order.id).delete()
    for plan_input in req.plans:
        plan = db.query(Plan).filter(Plan.id == plan_input.plan_id).one()
        db.add(
            OrderPlan(
                order_id=order.id,
                plan_id=plan_input.plan_id,
                price_at_purchase=float(plan.base_price),
                override_price=plan_input.override_price,
                discount_type=plan_input.discount_type,
                discount_value=plan_input.discount_value,
            )
        )

    # Replace addons
    db.query(OrderAddon).filter(OrderAddon.order_id == order.id).delete()
    for addon_input in req.addons:
        db.add(
            OrderAddon(
                order_id=order.id,
                addon_id=addon_input.addon_id,
                quantity=addon_input.quantity,
                override_price=addon_input.override_price,
                discount_type=addon_input.discount_type,
                discount_value=addon_input.discount_value,
            )
        )

    db.commit()
    return _to_response(_load_order(db, order.id))
