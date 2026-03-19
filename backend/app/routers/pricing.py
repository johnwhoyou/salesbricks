from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.schemas.pricing import CalculatePriceRequest, CalculatePriceResponse
from app.services.pricing import calculate_price

router = APIRouter(prefix="/api/v1", tags=["pricing"])


@router.post("/calculate-price", response_model=CalculatePriceResponse)
def calculate(req: CalculatePriceRequest, db: Session = Depends(get_db)):
    return calculate_price(req, db)
