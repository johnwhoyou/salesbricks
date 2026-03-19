# Salesbrick Order Builder

A full-stack order builder for configuring telecom-style product subscriptions with live price calculation.

## Tech Stack

- **Frontend:** Next.js 15, TypeScript, TailwindCSS, shadcn/ui, TanStack Query, zod
- **Backend:** FastAPI, Python 3.12, Pydantic, SQLAlchemy
- **Database:** PostgreSQL 16
- **Infrastructure:** Docker Compose

## Quick Start

```bash
docker compose up --build
```

| Service       | URL                        |
|---------------|----------------------------|
| Frontend      | http://localhost:3000       |
| Backend API   | http://localhost:8000       |
| Swagger Docs  | http://localhost:8000/docs  |

## Features

- Customer info input (name, start date, contract length, billing frequency)
- Multi-plan selection across products (SIM, Internet, TV)
- Addon configuration with quantities
- Inline price editing (overrides)
- Per-line-item discounts (percentage or fixed)
- Live cost summary with monthly and contract-total breakdown
- Stateless REST API for price calculation
- Auto-seeded product catalog

## API Endpoints

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|--------------------------------------|
| GET    | `/api/v1/health`            | Health check                         |
| GET    | `/api/v1/products`          | List all products with plans & addons|
| GET    | `/api/v1/products/{id}`     | Get a single product                 |
| POST   | `/api/v1/calculate-price`   | Stateless price calculation          |
| POST   | `/api/v1/orders`            | Create an order                      |
| GET    | `/api/v1/orders/{id}`       | Get order details                    |
| PUT    | `/api/v1/orders/{id}`       | Update an order                      |

## Project Structure

```
├── frontend/               # Next.js app
│   └── src/
│       ├── app/            # Pages (App Router)
│       ├── components/     # UI and order-builder components
│       ├── hooks/          # React Query hooks
│       └── lib/            # API client, types, validation schemas
├── backend/                # FastAPI app
│   └── app/
│       ├── models/         # SQLAlchemy models
│       ├── schemas/        # Pydantic request/response schemas
│       ├── services/       # Pricing engine
│       ├── routers/        # API route handlers
│       └── seed.py         # Catalog seed data
├── docker-compose.yml      # One-command setup
└── docs/SDD.md             # System Design Document
```
