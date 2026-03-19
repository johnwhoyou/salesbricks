import uuid
from datetime import date, datetime, timezone
from sqlalchemy import String, Integer, Numeric, ForeignKey, Date, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db import Base


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    customer_name: Mapped[str] = mapped_column(String(200))
    start_date: Mapped[date] = mapped_column(Date)
    contract_months: Mapped[int] = mapped_column(Integer)
    end_date: Mapped[date] = mapped_column(Date)
    billing_frequency: Mapped[str] = mapped_column(String(20), default="monthly")
    status: Mapped[str] = mapped_column(String(20), default="draft")
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    plans: Mapped[list["OrderPlan"]] = relationship(
        back_populates="order", cascade="all, delete-orphan"
    )
    addons: Mapped[list["OrderAddon"]] = relationship(
        back_populates="order", cascade="all, delete-orphan"
    )


class OrderPlan(Base):
    __tablename__ = "order_plans"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    order_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("orders.id"))
    plan_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("plans.id"))
    price_at_purchase: Mapped[float] = mapped_column(Numeric(10, 2))
    override_price: Mapped[float | None] = mapped_column(
        Numeric(10, 2), nullable=True
    )
    discount_type: Mapped[str | None] = mapped_column(String(20), nullable=True)
    discount_value: Mapped[float | None] = mapped_column(
        Numeric(10, 2), nullable=True
    )

    order: Mapped["Order"] = relationship(back_populates="plans")
    plan: Mapped["Plan"] = relationship()


class OrderAddon(Base):
    __tablename__ = "order_addons"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    order_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("orders.id"))
    addon_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("addons.id"))
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    override_price: Mapped[float | None] = mapped_column(
        Numeric(10, 2), nullable=True
    )
    discount_type: Mapped[str | None] = mapped_column(String(20), nullable=True)
    discount_value: Mapped[float | None] = mapped_column(
        Numeric(10, 2), nullable=True
    )

    order: Mapped["Order"] = relationship(back_populates="addons")
    addon: Mapped["Addon"] = relationship()
