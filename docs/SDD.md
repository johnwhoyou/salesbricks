# System Design Document — Salesbrick Order Builder

## 1. Data Modeling

The schema is organized into two domains across six tables: **Catalog** (what can be sold) and **Orders** (what was sold).

**Catalog layer.** `Product` is a grouping entity representing a service category (SIM, Internet, TV). Each product has one-to-many relationships with `Plan` (subscription tiers with base pricing) and `Addon` (optional extras with quantity support). Both carry a `billing_unit` field and an `is_active` flag for soft deletion, preserving FK integrity for historical orders.

**Order layer.** `Order` captures customer info, contract terms (`contract_months`, `start_date`, `end_date`), and timestamps. `OrderPlan` is a junction table linking an order to multiple plans — one per product — with `price_at_purchase` (snapshots the catalog price at order creation), optional `override_price`, and per-line discount fields (`discount_type`, `discount_value`). `OrderAddon` follows the same pattern for addons, adding a `quantity` column.

**Key design decision.** Price overrides and discounts live on order line items, not on catalog entities. The catalog remains immutable while every deal can have custom pricing — the same pattern Stripe uses with catalog Prices vs. InvoiceItem amount overrides.

**Discount semantics.** Fixed discounts apply to the entire line item total, not per unit: 3 x $5.99 with a $2.00 fixed discount = ($5.99 x 3) - $2.00 = $15.97/mo. Per-unit discounts can be achieved via price overrides instead. Percentage discounts apply as a multiplier on the line total, capped at 100%.

## 2. Multi-Tenant Considerations

The current schema is single-tenant. To support multi-tenancy:

- Add a `tenant_id` FK to `Product` and `Order`; filter all queries by tenant at the ORM layer.
- Enforce isolation via PostgreSQL row-level security (RLS) policies, ensuring no cross-tenant data leakage even from raw SQL.
- For larger deployments requiring stricter isolation: schema-per-tenant partitioning.
- Extract tenant identity from JWT claims at the API middleware layer.

## 3. Future Pricing Complexity

The `billing_unit` field already supports monthly/annual cycles. The architecture is designed to extend to:

- **Volume-based / tiered pricing.** Add a `PriceTier` table linked to Plan with quantity thresholds and per-tier rates. Support both cumulative (graduated) and slab calculation modes via a `tier_mode` discriminator.
- **Usage-based pricing.** Add `billing_unit: "usage"` and a `UsageRecord` table for metered consumption. The pricing service aggregates usage records at billing time rather than using a fixed base price.
- **One-time fees.** Add `billing_unit: "one_time"` — the pricing service skips multiplication by `contract_months` for these items.
- **Strategy pattern.** The pricing service's `_apply_discount` function is already isolated. A `PricingStrategy` interface could be introduced to swap calculation logic per billing type without modifying the core flow.

## 4. Trade-offs & Assumptions

| Decision | Rationale |
|---|---|
| **Single contract length per order** | A real telecom order might have different terms per product (24-month SIM, 12-month Internet). We chose a single `contract_months` on Order for simplicity. Per-plan terms would require `contract_months` on OrderPlan and complicate the cost summary UX. |
| **Stateless price calculation** | The `/calculate-price` endpoint takes raw inputs and does not require a saved order. This enables real-time cost preview during order building. The client sends the full payload on every call — the UX benefit of instant feedback outweighs the payload overhead. |
| **OrderPlan junction table** | Supports multi-plan bundles (SIM + Internet + TV in one order). "One plan per product" is enforced at the application level rather than the database level, keeping the schema flexible. |
| **Fixed discounts per line item, not per unit** | Simpler mental model for sales teams. Per-unit discounts can be achieved via price overrides. |
| **No authentication** | Out of scope for a take-home. Would implement via JWT middleware on FastAPI with role-based access control. |

## 5. What Was Not Implemented

- **Authentication / RBAC.** Would add JWT auth via FastAPI middleware. Roles: admin (full CRUD), sales rep (create/edit own orders), viewer (read-only).
- **Order status workflow.** Currently just `"draft"`. Would add a state machine: draft → confirmed → active → cancelled/expired, with validation rules governing each transition.
- **Audit logging.** Would add an event sourcing table or change history to track who modified what and when, critical for sales compliance.
- **Pagination.** Products and orders endpoints return all records. Would add cursor-based pagination for production workloads.

## 6. Future Features

- **AI integration.** Natural language order creation — *"Create a SIM Family plan for Acme Corp with 20% off and 3 data packs."* An LLM parses this into the structured API payload, dramatically speeding up sales rep workflows.
- **Reporting.** Order analytics dashboard — revenue by product, discount impact analysis, average contract value, plan popularity. TimescaleDB for time-series aggregation.
- **CRM integration.** Bidirectional sync with Salesforce/HubSpot via webhooks. When an order is confirmed, push the deal to CRM. When a CRM contact is updated, reflect in the order system. Event-driven architecture (`order.created`, `order.updated`) decouples the core system from any specific CRM vendor.
