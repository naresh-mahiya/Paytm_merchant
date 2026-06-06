from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class HealthScoreRequest(BaseModel):
    monthly_revenue: float
    prev_month_revenue: float
    transaction_count: int
    success_rate: float
    inventory_health_pct: float = 1.0
    customer_retention_rate: float = 0.5

@router.post("/calculate")
def calculate_health_score(request: HealthScoreRequest):
    growth = (request.monthly_revenue - request.prev_month_revenue) / max(request.prev_month_revenue, 1)

    revenue_stability = min(100, int(50 + (request.transaction_count / 10)))
    growth_trend = min(100, int(50 + growth * 100))
    inventory_management = int(request.inventory_health_pct * 100)
    customer_retention = int(request.customer_retention_rate * 100)
    payment_compliance = min(100, int(request.success_rate * 100))

    breakdown = {
        "revenueStability": revenue_stability,
        "growthTrend": growth_trend,
        "inventoryManagement": inventory_management,
        "customerRetention": customer_retention,
        "paymentCompliance": payment_compliance,
    }
    total = sum(breakdown.values()) // 5

    insights = []
    if growth > 0.1:
        insights.append(f"Revenue grew {growth * 100:.0f}% this month")
    if request.success_rate >= 0.95:
        insights.append("Excellent payment success rate")
    if total >= 75:
        insights.append("Business health is excellent!")
    elif total >= 50:
        insights.append("Good health - focus on growth")
    else:
        insights.append("Increase transaction volume to improve score")

    return {"total": total, "breakdown": breakdown, "insights": insights}
