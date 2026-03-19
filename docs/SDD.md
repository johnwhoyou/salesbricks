# System Design Document — Salesbrick Order Builder

## 1. Data Modeling

The schema uses five tables organized around two domains: **Catalog** (what can be sold) and **Orders** (what was sold).

### Catalog Domain

**Product** serves as a grouping entity (e.g., "Cloud Phone System"). Each product has a one-to-many relationship with both **Plan** and **Addon**. Plans represent the base subscription tier (e.g., "Standard — $29.99/mo"), while addons represent optional line items that can be attached to an order (e.g., "Extra Phone Number — $5.99/mo"). Both Plan and Addon carry a `billing_unit` field (`monthly`, `annual`) and an `is_active` flag for soft deletion, preserving FK integrity for existing orders rather than orphaning references.

### Order Domain

**Order** captures a single configured subscription: customer info, contract terms, and exactly one selected plan via a direct `plan_id` foreign key. The `price_at_purchase` column snapshots the catalog price at order creation time, ensuring historical accuracy even if catalog prices change later. Price overrides and discounts live on the order itself (`plan_price_override`, `plan_discount_type`, `plan_discount_value`), not on the catalog — the catalog remains immutable.

**OrderAddon** is a junction table linking orders to addons with per-line-item `quantity`, `override_price`, `discount_type`, and `discount_value`. This mirrors the same override/discount pattern used on the plan line, giving sales teams full flexibility to negotiate pricing per line item (e.g., "20% off the plan, full price on addons").

### Discount Semantics

Fixed discounts apply to the entire line item total, not per unit: 3 x $5.99 with a $2.00 fixed discount = ($5.99 x 3) - $2.00 = $15.97. This prevents negative unit prices and matches how sales teams typically think about discounts. Percentage discounts apply as a multiplier on the line total.

### Multi-Tenant Considerations

The current schema is single-tenant. To support multi-tenancy:

- Add a `tenant_id` column to Product, Plan, Addon, and Order tables.
- Enforce tenant isolation via row-level security policies in PostgreSQL, or through query-scoped filtering at the ORM layer.
- Extract tenant identity from JWT claims at the API layer, ensuring no cross-tenant data leakage.

### Future Pricing Complexity

The `billing_unit` field already supports monthly and annual cycles. To handle more advanced pricing models (volume-based, tiered, usage-based, one-time fees), the recommended approach is:

- Introduce a **PricingRule** table with a `type` discriminator and a `configuration` JSON column for rule-specific parameters (e.g., tier thresholds, per-unit rates, included quantities).
- Implement the pricing engine as a **strategy pattern**, where each rule type dispatches to a dedicated calculator. The stateless `/calculate-price` endpoint already provides the right abstraction boundary — the frontend does not need to know which pricing strategy is active.

---

## 2. Trade-offs & Assumptions

### Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| **Plan FK on Order** | Direct `plan_id` column | One plan per order; simpler than a junction table, fewer joins. `price_at_purchase` preserves the catalog price at the time of sale. |
| **Price overrides on line items** | Override columns on Order / OrderAddon | Catalog stays immutable. Same pattern as Stripe (catalog Price vs. InvoiceItem amount override). |
| **Per-line-item discounts** | Discount fields on each line item | More flexible than order-level discounts. Sales teams negotiate per line. |
| **Soft delete** | `is_active` flag on Plans and Addons | Preserves FK integrity for historical orders. Hard delete would orphan references. |
| **Stateless price calculation** | `/calculate-price` accepts a full payload, returns computed totals | No saved order required. Enables real-time UI preview and external integrations (e.g., a CRM calling the API to preview pricing). |
| **Separate frontend/backend** | Next.js + FastAPI as independent services | Clear API boundary. Either side can be replaced or scaled independently. |
| **Validation with zod** | zod schemas on the frontend | Native TypeScript type inference, first-class shadcn/ui form integration, single source of truth for validation rules and types. |
| **REST API** | REST with JSON payloads | Simple, well-understood, sufficient for current scope. GraphQL would be a future consideration for internal APIs that need flexible field selection. |

### What Was Not Implemented

- **Authentication / authorization** — Out of scope for a take-home exercise. In production, this would be the first addition (JWT-based auth, role-based access for sales reps vs. managers).
- **Order editing UI** — The backend supports `PUT /orders/{id}`, but the frontend only creates new orders. Editing would reuse the same form components with pre-populated state.
- **Pagination** — Product and order lists are unpaginated. Acceptable for the current seed data size; would add cursor-based pagination for production.
- **Audit logging** — No change history is recorded. A production system would log who changed what and when, either via database triggers or application-level event sourcing.

### Future Features

- **AI-Powered Deal Assistant** — A GPT-integrated service that suggests optimal plan/addon combinations based on customer profile and historical order data, and auto-generates discount justifications for approval workflows.
- **Reporting & Analytics** — Aggregate order data to surface MRR, ARPU, and discount frequency metrics via materialized views or a time-series store like TimescaleDB, exposed through a dashboard.
- **CRM Integration** — Sync orders to Salesforce or HubSpot via an event-driven architecture: domain events (`order.created`, `order.updated`) publish to a message queue, consumed by CRM-specific adapter services. This decouples the core system from any single CRM vendor.
