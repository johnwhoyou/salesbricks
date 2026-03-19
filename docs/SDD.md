# System Design Document — Salesbrick Order Builder

## 1. Data Modeling

The schema separates **what can be sold** (catalog) from **what was sold** (orders) across six tables:

```
┌─────────┐       ┌─────────┐       ┌─────────┐
│ Product │──1:N──│  Plan   │       │  Addon  │
│─────────│       │─────────│       │─────────│
│ id (PK) │       │ id (PK) │       │ id (PK) │
│ name    │       │ product…│       │ product…│
│ desc    │──1:N──│ base_pr…│       │ base_pr…│
└─────────┘       │ billing…│       │ unit_la…│
                  │ is_acti…│       │ has_qty │
                  └────┬────┘       └────┬────┘
                       │                 │
          ─ ─ ─ ─ ─ ─ ┼ ─ ─ ─ ─ ─ ─ ─ ┼ ─ ─ ─ ─  (order-time snapshot)
                       │                 │
                  ┌────┴────┐       ┌────┴────┐
┌─────────┐       │OrderPlan│       │OrderAdd…│
│  Order  │──1:N──│─────────│──N:1──│─────────│
│─────────│       │ price_… │       │ quantity│
│ id (PK) │──1:N──│ overri… │       │ overri… │
│ cust_na…│       │ disc_t… │       │ disc_t… │
│ start_d…│       │ disc_v… │       │ disc_v… │
│ contrac…│       └─────────┘       └─────────┘
│ end_date│
│ status  │
└─────────┘
```

**Catalog layer.** `Product` groups related offerings (SIM, Internet, TV). `Plan` represents subscription tiers with base pricing. `Addon` represents optional extras, some supporting quantity (`has_quantity`, `unit_label`). Both carry `is_active` for soft-deletion — preserving FK integrity for historical orders while hiding deprecated items from the catalog.

**Order layer.** `Order` captures customer info and contract terms. `OrderPlan` is a junction table enabling **multi-plan orders** (e.g., SIM Family + Internet Premium in one deal). `OrderAddon` stores addon selections with quantity. Both line-item tables carry:

- **`price_at_purchase`** — Snapshots the catalog price at order creation. If the catalog price changes tomorrow, existing orders retain their original pricing. This is the same pattern Stripe uses with `Price` objects vs. `InvoiceLineItem` amounts.
- **`override_price`** — Optional per-deal custom pricing, set by the sales rep.
- **`discount_type` / `discount_value`** — Per-line discounts (percentage or fixed amount).

**Why overrides live on line items, not on the catalog:** The catalog stays immutable and shared. Every deal can have custom pricing without creating one-off catalog entries, avoiding the "snowflake SKU" problem that plagues many billing systems.

**Discount semantics.** Fixed discounts apply to the **line total**, not per unit: 3 × $5.99 with $2.00 off = $15.97/mo. This is simpler for sales teams to reason about. Per-unit adjustments are handled via price overrides instead. Percentage discounts are capped at 100%.

## 2. Multi-Tenant Considerations

The current implementation is single-tenant. A multi-tenant evolution would layer in:

| Layer | Approach | Why |
|-------|----------|-----|
| **Data isolation** | Add `tenant_id` FK on `Product` and `Order`; index and filter all queries by tenant | Minimal schema change, works at any scale |
| **Enforcement** | PostgreSQL Row-Level Security (RLS) policies: `CREATE POLICY tenant_isolation ON orders USING (tenant_id = current_setting('app.tenant_id'))` | Prevents cross-tenant leakage even from raw SQL or ORM bugs — defense in depth |
| **Identity** | Extract `tenant_id` from JWT claims via FastAPI middleware; set `app.tenant_id` on each DB session | Zero-trust per-request isolation |
| **Scaling** | Schema-per-tenant for regulated industries or large tenants needing dedicated resources | Stronger isolation boundary when compliance requires it |

The application-level filtering + RLS combination is deliberate: application filtering is fast (indexed), RLS is a safety net that catches bugs.

## 3. Future Pricing Complexity

The current model handles flat monthly pricing with optional overrides and discounts. The architecture is designed to extend to more complex models without rewriting the core:

**Volume / tiered pricing.** Introduce a `PriceTier` table linked to `Plan`:

```
PriceTier: plan_id | min_qty | max_qty | unit_price | tier_mode
```

`tier_mode` distinguishes **graduated** (each tier priced independently) from **slab** (entire quantity at the qualifying tier). The pricing service would iterate tiers based on the order's total seat count.

**Usage-based pricing.** Add `billing_unit: "metered"` and a `UsageRecord` table capturing consumption events with timestamps. At billing time, the pricing service aggregates usage records within the billing period rather than using a static base price. This mirrors how AWS bills per-GB or per-request.

**One-time fees.** Add `billing_unit: "one_time"` — the pricing service skips multiplication by `contract_months` for setup fees, equipment charges, etc.

**Composite orders.** The `OrderPlan` junction table already supports bundling multiple products. Bundle discounts could be modeled as a `BundleRule` table that triggers when specific product combinations are present.

**Why this works without a rewrite:** The pricing service's `_apply_discount` function is already isolated from plan/addon iteration. Each billing type would become a pricing strategy — a function that takes a line item and returns a monthly cost. The core loop (`for each line → compute cost → sum`) remains unchanged.

## 4. Trade-offs & Assumptions

| Decision | Alternatives considered | Why we chose this |
|----------|------------------------|-------------------|
| **Single `contract_months` on Order, not per plan** | Per-plan contract terms on `OrderPlan` | A real telecom order might have 24-month SIM + 12-month Internet. We chose simplicity — the cost summary UX becomes significantly more complex with per-plan terms, and it wasn't required by the spec. Migration path: add `contract_months` to `OrderPlan` with a default fallback to `Order.contract_months`. |
| **Stateless `POST /calculate-price`** | Store draft order in DB, recalculate on fetch | The endpoint takes raw inputs without requiring a saved order. This enables instant cost preview during order building — the client sends the full payload on each keystroke (debounced to 300ms). The alternative would add DB writes on every form change, complicating the UX and adding latency. |
| **Application-level "one plan per product" constraint** | Unique DB constraint on `(order_id, product_id)` | We'd need a `product_id` column on `OrderPlan` (denormalized from `Plan.product_id`), which felt wrong. The frontend enforces the constraint via toggle logic. The DB schema stays flexible for future bundle types that might allow multiple plans per product. |
| **Price overrides as nullable columns, not a separate table** | `PriceAdjustment` table with polymorphic types | Two columns (`override_price`, `discount_type/value`) are simpler than a join table for the current scope. If adjustment types proliferate (loyalty credits, promotional codes, negotiated rates), a separate `LineAdjustment` table with a `type` discriminator would be the next evolution. |
| **No authentication** | JWT middleware + RBAC | Out of scope. Would integrate via FastAPI's dependency injection: a `get_current_user` dependency that validates JWT tokens and extracts role claims. |

## 5. What Was Not Implemented

- **Authentication / RBAC** — Would add JWT auth as a FastAPI dependency. Roles: `admin` (full CRUD, catalog management), `sales_rep` (create/edit own orders), `viewer` (read-only). FastAPI's dependency injection makes this a middleware concern that doesn't touch business logic.

- **Order status workflow** — Currently orders are created as `"confirmed"`. Production would implement a state machine: `draft → confirmed → active → cancelled | expired`, with validation rules per transition (e.g., `confirmed → active` requires payment method on file) and an `OrderStatusTransition` audit table.

- **Audit logging** — Would add an `order_events` table capturing every mutation with `event_type`, `changed_by`, `diff`, and `timestamp`. Critical for sales compliance ("who changed the discount and when?"). Could use PostgreSQL triggers for automated capture.

- **Pagination** — Endpoints return all records. Production would use cursor-based pagination (`WHERE created_at < :cursor ORDER BY created_at DESC LIMIT 20`) over offset pagination, since offset degrades with large datasets.

## 6. Future Features

**AI-powered order creation.** A natural language interface for sales reps: *"Create a SIM Family plan for Acme Corp, 24 months, with International Calls and 20% off the plan."* An LLM parses intent into the structured `CreateOrderRequest` payload using tool/function calling. The structured API already exists — the AI layer is a translation concern, not a rewrite. This could reduce order creation time from minutes to seconds for experienced reps.

**Reporting & analytics.** A dashboard showing revenue by product, discount utilization rates, average contract value, and plan popularity over time. The `price_at_purchase` snapshot on every order line item means we can compute accurate historical revenue without replaying pricing logic. PostgreSQL's window functions handle most aggregations; for time-series at scale, a materialized view or TimescaleDB extension would be appropriate.

**CRM integration.** Bidirectional sync with Salesforce/HubSpot via an event-driven architecture. The system would emit domain events (`order.created`, `order.confirmed`) to a message queue. CRM adapters subscribe to relevant events and push updates. This decouples the core system from any specific CRM vendor — swapping Salesforce for HubSpot means writing a new adapter, not modifying the order service.
