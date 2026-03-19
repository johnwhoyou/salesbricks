# Salesbrick Order Builder

A full-stack order builder for configuring telecom-style product subscriptions with live price calculation.

## Tech Stack

- **Frontend:** Next.js 15, TypeScript, TailwindCSS, shadcn/ui, TanStack Query, zod
- **Backend:** FastAPI, Python 3.12, Pydantic, SQLAlchemy
- **Database:** PostgreSQL 16
- **Infrastructure:** Docker Compose

## Quick Start

```bash
# Clone and start
git clone <repo-url>
cd salesbrick-exam
docker compose up --build

# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API docs: http://localhost:8000/docs
```

## Features

- Customer info input (name, start date, contract length)
- Plan selection across multiple products
- Addon configuration with quantities
- Inline price editing (overrides)
- Per-line-item discounts (percentage or fixed)
- Live cost summary with breakdown
- REST API for price calculation
- Auto-seeded product catalog

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/products` | List all products with plans & addons |
| POST | `/api/v1/calculate-price` | Stateless price calculation |
| POST | `/api/v1/orders` | Create an order |
| GET | `/api/v1/orders/{id}` | Get order details |
| PUT | `/api/v1/orders/{id}` | Update an order |

## Project Structure

```
├── frontend/          # Next.js app
├── backend/           # FastAPI app
├── docker-compose.yml # One-command setup
└── docs/SDD.md        # System Design Document
```
