import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router

# Sites allowed to call this API. Override with a comma-separated ALLOWED_ORIGINS.
DEFAULT_ORIGINS = "http://localhost:3000,http://localhost:5173,https://data-twin.vercel.app"
ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("ALLOWED_ORIGINS", DEFAULT_ORIGINS).split(",")
    if origin.strip()
]

app = FastAPI(
    title="Data Twin API",
    description="Privacy-preserving behavioral modeling from consent-based data exports",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
