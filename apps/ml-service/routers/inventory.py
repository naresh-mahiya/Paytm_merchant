from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import numpy as np

router = APIRouter()

class InventoryItem(BaseModel):
    product_id: str
    product_name: str
    current_stock: float
    daily_sales_rate: float
    min_stock_level: float = 10

class InventoryPredictionRequest(BaseModel):
    items: List[InventoryItem]

@router.post("/predict")
def predict_inventory(request: InventoryPredictionRequest):
    predictions = []
    for item in request.items:
        if item.daily_sales_rate > 0:
            stockout_days = int(item.current_stock / item.daily_sales_rate)
            reorder_needed = item.current_stock <= item.min_stock_level * 1.5
            recommended_reorder = int(item.daily_sales_rate * 30)
        else:
            stockout_days = 9999
            reorder_needed = False
            recommended_reorder = 0

        predictions.append({
            "product_id": item.product_id,
            "product_name": item.product_name,
            "stockout_days": stockout_days,
            "reorder_needed": reorder_needed,
            "recommended_reorder": recommended_reorder,
            "urgency": "critical" if stockout_days <= 2 else "warning" if stockout_days <= 5 else "healthy",
        })

    return {"predictions": predictions}
