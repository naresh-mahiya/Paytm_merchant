from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import forecast, inventory, health_score

app = FastAPI(
    title="Paytm Merchant Copilot ML Service",
    description="Machine learning forecasting and analytics for merchant data",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(forecast.router, prefix="/forecast", tags=["Forecasting"])
app.include_router(inventory.router, prefix="/inventory", tags=["Inventory"])
app.include_router(health_score.router, prefix="/health-score", tags=["Health Score"])

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ML Service", "models": ["Prophet", "XGBoost", "SKLearn"]}
