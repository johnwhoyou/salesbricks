from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from app.db import get_db
from app.models import Product
from app.schemas.product import ProductResponse

router = APIRouter(prefix="/api/v1", tags=["products"])


@router.get("/products", response_model=list[ProductResponse])
def list_products(db: Session = Depends(get_db)):
    products = (
        db.query(Product)
        .options(joinedload(Product.plans), joinedload(Product.addons))
        .all()
    )
    return products


@router.get("/products/{product_id}", response_model=ProductResponse)
def get_product(product_id: UUID, db: Session = Depends(get_db)):
    product = (
        db.query(Product)
        .options(joinedload(Product.plans), joinedload(Product.addons))
        .filter(Product.id == product_id)
        .one()
    )
    return product
