from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import tenders

app = FastAPI(title="CleanTender API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "cleantender-api"}


app.include_router(tenders.router)
