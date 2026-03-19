from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.db import engine, Base
    import app.models  # noqa: register models
    from app.seed import seed

    Base.metadata.create_all(bind=engine)
    seed()
    yield


app = FastAPI(title="Salesbrick Order Builder API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def health():
    return {"status": "ok"}


from app.routers import pricing, products, orders

app.include_router(pricing.router)
app.include_router(products.router)
app.include_router(orders.router)
