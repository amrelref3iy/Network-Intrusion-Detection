from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routes.prediction import router as prediction_router

app = FastAPI(
    title="Network Intrusion Detection System",
    description="Machine Learning Based Network Intrusion Detection API",
    version="1.0.0"
)

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Network Intrusion Detection API is running!",
        "status": "Online"
    }


@app.get("/health")
def health_check():
    return {"status": "Healthy"}


app.include_router(prediction_router)