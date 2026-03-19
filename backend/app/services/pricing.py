from sqlalchemy.orm import Session, joinedload
from app.models import Plan, Addon
from app.schemas.pricing import (
    CalculatePriceRequest,
    CalculatePriceResponse,
    PlanPriceDetail,
    AddonPriceDetail,
    PriceSummary,
    DiscountDetail,
)


def _apply_discount(
    price: float, discount_type: str | None, discount_value: float | None
) -> tuple[float, float]:
    """Returns (discounted_price, discount_amount). Ensures price >= 0."""
    if not discount_type or discount_value is None:
        return price, 0.0
    if discount_type == "percentage":
        capped = min(discount_value, 100)
        amount = round(price * capped / 100, 2)
    else:  # fixed
        amount = round(min(discount_value, price), 2)
    return round(price - amount, 2), amount


def calculate_price(
    req: CalculatePriceRequest, db: Session
) -> CalculatePriceResponse:
    # Plans
    plan_details: list[PlanPriceDetail] = []
    for plan_input in req.plans:
        plan = (
            db.query(Plan)
            .options(joinedload(Plan.product))
            .filter(Plan.id == plan_input.plan_id)
            .one()
        )
        effective = (
            plan_input.price_override
            if plan_input.price_override is not None
            else float(plan.base_price)
        )
        monthly, discount_amt = _apply_discount(
            effective,
            plan_input.discount.type if plan_input.discount else None,
            plan_input.discount.value if plan_input.discount else None,
        )
        plan_details.append(
            PlanPriceDetail(
                name=plan.name,
                product_name=plan.product.name,
                base_price=float(plan.base_price),
                effective_price=effective,
                discount=DiscountDetail(
                    type=plan_input.discount.type,
                    value=plan_input.discount.value,
                    amount=discount_amt,
                )
                if plan_input.discount and discount_amt > 0
                else None,
                monthly_cost=monthly,
                total_cost=round(monthly * req.contract_months, 2),
            )
        )

    # Addons
    addon_details: list[AddonPriceDetail] = []
    for addon_input in req.addons:
        addon = db.query(Addon).filter(Addon.id == addon_input.addon_id).one()
        unit_price = (
            addon_input.price_override
            if addon_input.price_override is not None
            else float(addon.base_price)
        )
        line_total = round(unit_price * addon_input.quantity, 2)
        monthly, discount_amt = _apply_discount(
            line_total,
            addon_input.discount.type if addon_input.discount else None,
            addon_input.discount.value if addon_input.discount else None,
        )
        addon_details.append(
            AddonPriceDetail(
                name=addon.name,
                unit_price=unit_price,
                quantity=addon_input.quantity,
                discount=DiscountDetail(
                    type=addon_input.discount.type,
                    value=addon_input.discount.value,
                    amount=discount_amt,
                )
                if addon_input.discount and discount_amt > 0
                else None,
                monthly_cost=monthly,
                total_cost=round(monthly * req.contract_months, 2),
            )
        )

    # Summary
    plans_monthly = sum(p.monthly_cost for p in plan_details)
    addons_monthly = sum(a.monthly_cost for a in addon_details)
    monthly_total = round(plans_monthly + addons_monthly, 2)

    return CalculatePriceResponse(
        plans=plan_details,
        addons=addon_details,
        summary=PriceSummary(
            monthly_total=monthly_total,
            contract_total=round(monthly_total * req.contract_months, 2),
            contract_months=req.contract_months,
        ),
    )
