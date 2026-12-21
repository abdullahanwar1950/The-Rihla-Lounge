-- ============================================================================
-- The Rihla Lounge — Restaurant POS & ERP Reporting Database Schema (PostgreSQL)
-- Supports: Single/Multi-Location POS, Recipe BOMs, Weighted-Avg Inventory,
--           Procurement (PO/GRN), Physical Stock Counts, Labor Costing,
--           Refunds/Voids, Customer Retention, and Trend Analytics.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Location & Staff Access
CREATE TABLE locations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code          VARCHAR(32) NOT NULL UNIQUE,
  name          VARCHAR(120) NOT NULL,
  address       TEXT,
  currency_code CHAR(3) NOT NULL DEFAULT 'BDT',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO locations (code, name, address)
VALUES ('UTTARA-17', 'The Rihla Lounge — Uttara Sector 17', '6th Avenue, Plot-20, Uttara Sector 17, Dhaka')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE staff_accounts (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id    UUID NOT NULL REFERENCES locations(id),
  staff_code     VARCHAR(64) NOT NULL UNIQUE,
  role           VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'manager', 'sales')),
  password_hash  TEXT NOT NULL,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Customers & Loyalty
CREATE TABLE customers (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id    UUID NOT NULL REFERENCES locations(id),
  full_name      VARCHAR(120),
  mobile_number  VARCHAR(32) UNIQUE,
  membership_no  VARCHAR(64) UNIQUE,
  first_order_at TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Menu, Variants & Recipe BOMs
CREATE TABLE menu_categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL UNIQUE,
  sort_order  INT NOT NULL DEFAULT 0
);

CREATE TABLE menu_subcategories (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id  UUID NOT NULL REFERENCES menu_categories(id) ON DELETE CASCADE,
  name         VARCHAR(100) NOT NULL,
  sort_order   INT NOT NULL DEFAULT 0,
  UNIQUE (category_id, name)
);

CREATE TABLE menu_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id  UUID NOT NULL REFERENCES menu_subcategories(id) ON DELETE RESTRICT,
  sku             VARCHAR(64) UNIQUE,
  name            VARCHAR(160) NOT NULL,
  variant_label   VARCHAR(64),
  unit_price      NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  is_mrp          BOOLEAN NOT NULL DEFAULT FALSE,
  description     TEXT,
  recipe_locked   BOOLEAN NOT NULL DEFAULT FALSE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Inventory, Procurement & Costing
CREATE TABLE inventory_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id      UUID NOT NULL REFERENCES locations(id),
  name             VARCHAR(160) NOT NULL,
  category         VARCHAR(80) NOT NULL,
  unit             VARCHAR(24) NOT NULL,
  current_qty      NUMERIC(14, 6) NOT NULL DEFAULT 0,
  low_stock_min    NUMERIC(14, 6) NOT NULL DEFAULT 0,
  weighted_avg_cost NUMERIC(14, 4) NOT NULL DEFAULT 0,
  last_unit_cost   NUMERIC(14, 4) NOT NULL DEFAULT 0,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (location_id, name)
);

CREATE TABLE menu_item_recipes (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id       UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  inventory_item_id  UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
  quantity_per_sale  NUMERIC(14, 6) NOT NULL CHECK (quantity_per_sale > 0),
  UNIQUE (menu_item_id, inventory_item_id)
);

CREATE TABLE vendors (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           VARCHAR(160) NOT NULL,
  contact_person VARCHAR(120),
  phone          VARCHAR(32),
  category       VARCHAR(80),
  notes          TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE purchase_orders (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id        UUID NOT NULL REFERENCES locations(id),
  po_number          VARCHAR(40) NOT NULL UNIQUE,
  vendor_id          UUID NOT NULL REFERENCES vendors(id),
  status             VARCHAR(32) NOT NULL CHECK (status IN (
    'draft', 'pending_manager_approval', 'pending_approval',
    'returned_to_requester', 'issued', 'partially_received',
    'received', 'rejected', 'cancelled', 'deleted'
  )),
  expected_date      DATE,
  created_by         UUID REFERENCES staff_accounts(id),
  manager_approved_by UUID REFERENCES staff_accounts(id),
  admin_approved_by  UUID REFERENCES staff_accounts(id),
  notes              TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE purchase_order_items (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id  UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  inventory_item_id  UUID NOT NULL REFERENCES inventory_items(id),
  ordered_qty        NUMERIC(14, 6) NOT NULL CHECK (ordered_qty > 0),
  received_qty       NUMERIC(14, 6) NOT NULL DEFAULT 0,
  unit_cost          NUMERIC(14, 4) NOT NULL CHECK (unit_cost >= 0)
);

CREATE TABLE goods_received_notes (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id        UUID NOT NULL REFERENCES locations(id),
  grn_number         VARCHAR(40) NOT NULL UNIQUE,
  purchase_order_id  UUID REFERENCES purchase_orders(id),
  vendor_id          UUID NOT NULL REFERENCES vendors(id),
  invoice_ref        VARCHAR(80),
  received_by        UUID REFERENCES staff_accounts(id),
  notes              TEXT,
  received_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE grn_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grn_id              UUID NOT NULL REFERENCES goods_received_notes(id) ON DELETE CASCADE,
  inventory_item_id   UUID NOT NULL REFERENCES inventory_items(id),
  ordered_qty         NUMERIC(14, 6) NOT NULL DEFAULT 0,
  accepted_qty        NUMERIC(14, 6) NOT NULL DEFAULT 0,
  rejected_qty        NUMERIC(14, 6) NOT NULL DEFAULT 0,
  rejection_reason    TEXT,
  unit_cost           NUMERIC(14, 4) NOT NULL CHECK (unit_cost >= 0),
  reference_unit_cost NUMERIC(14, 4)
);

CREATE TABLE physical_stock_counts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id  UUID NOT NULL REFERENCES locations(id),
  count_number VARCHAR(40) NOT NULL UNIQUE,
  counted_by   UUID REFERENCES staff_accounts(id),
  counted_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes        TEXT
);

CREATE TABLE physical_stock_count_items (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  count_id           UUID NOT NULL REFERENCES physical_stock_counts(id) ON DELETE CASCADE,
  inventory_item_id  UUID NOT NULL REFERENCES inventory_items(id),
  system_qty         NUMERIC(14, 6) NOT NULL,
  counted_qty        NUMERIC(14, 6) NOT NULL,
  variance_qty       NUMERIC(14, 6) GENERATED ALWAYS AS (counted_qty - system_qty) STORED,
  unit_cost_snapshot NUMERIC(14, 4) NOT NULL
);

CREATE TABLE stock_ledger (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id        UUID NOT NULL REFERENCES locations(id),
  inventory_item_id  UUID NOT NULL REFERENCES inventory_items(id),
  movement_type      VARCHAR(32) NOT NULL CHECK (movement_type IN (
    'OPENING_BALANCE', 'SALE_DEDUCTION', 'ORDER_VOID_RESTORE',
    'GRN_RECEIPT', 'STOCK_ADJUSTMENT', 'WASTAGE_ADJUSTMENT', 'PHYSICAL_COUNT'
  )),
  ref_number         VARCHAR(64),
  qty_change         NUMERIC(14, 6) NOT NULL,
  balance_before     NUMERIC(14, 6) NOT NULL,
  balance_after      NUMERIC(14, 6) NOT NULL,
  unit_cost_snapshot NUMERIC(14, 4),
  performed_by       UUID REFERENCES staff_accounts(id),
  note               TEXT,
  occurred_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Labor Costing (For Prime Cost Analysis)
CREATE TABLE labor_cost_entries (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id    UUID NOT NULL REFERENCES locations(id),
  shift_date     DATE NOT NULL,
  department     VARCHAR(64) NOT NULL DEFAULT 'All Staff',
  staff_count    INT NOT NULL DEFAULT 1,
  labor_cost     NUMERIC(12, 2) NOT NULL CHECK (labor_cost >= 0),
  notes          TEXT,
  recorded_by    UUID REFERENCES staff_accounts(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. POS Orders, Payments, Refunds, Voids & Audit
CREATE TABLE orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id      UUID NOT NULL REFERENCES locations(id),
  order_number     VARCHAR(40) NOT NULL UNIQUE,
  sold_by          UUID REFERENCES staff_accounts(id),
  customer_id      UUID REFERENCES customers(id),
  order_channel    VARCHAR(24) NOT NULL CHECK (order_channel IN ('Dine-In', 'Takeaway', 'Delivery', 'Third-Party')),
  table_ref        VARCHAR(40),
  guests           INT NOT NULL DEFAULT 1,
  gross_sales      NUMERIC(12, 2) NOT NULL,
  discount_pct     NUMERIC(5, 2) NOT NULL DEFAULT 0,
  discount_amount  NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax_amount       NUMERIC(12, 2) NOT NULL DEFAULT 0,
  net_sales        NUMERIC(12, 2) NOT NULL, -- Gross - Discount (before tax) or collected ex-tax
  total_collected  NUMERIC(12, 2) NOT NULL,
  status           VARCHAR(24) NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'voided', 'refunded', 'partially_refunded')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id        UUID REFERENCES menu_items(id),
  item_name           VARCHAR(160) NOT NULL,
  variant_label       VARCHAR(64),
  quantity            NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit_price          NUMERIC(12, 2) NOT NULL,
  ingredient_cost_unit NUMERIC(14, 4) NOT NULL DEFAULT 0, -- BOM cost snapshot at sale time
  line_total          NUMERIC(12, 2) NOT NULL
);

CREATE TABLE order_payments (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id       UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  payment_method VARCHAR(32) NOT NULL CHECK (payment_method IN ('Cash', 'Card', 'bKash / Nagad', 'Aggregator')),
  amount         NUMERIC(12, 2) NOT NULL,
  paid_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_refunds (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     UUID NOT NULL REFERENCES orders(id),
  refund_type  VARCHAR(16) NOT NULL CHECK (refund_type IN ('full', 'partial')),
  amount       NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  reason       TEXT NOT NULL,
  approved_by  UUID REFERENCES staff_accounts(id),
  refunded_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_voids (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     UUID NOT NULL REFERENCES orders(id),
  reason       TEXT,
  voided_by    UUID REFERENCES staff_accounts(id),
  approved_by  UUID REFERENCES staff_accounts(id),
  voided_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id  UUID NOT NULL REFERENCES locations(id),
  staff_id     UUID REFERENCES staff_accounts(id),
  action_type  VARCHAR(64) NOT NULL,
  entity_type  VARCHAR(40),
  entity_id    VARCHAR(64),
  payload      JSONB,
  occurred_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Analytical Indexes
CREATE INDEX idx_orders_loc_created_status ON orders (location_id, created_at, status);
CREATE INDEX idx_orders_channel ON orders (order_channel, created_at);
CREATE INDEX idx_orders_customer ON orders (customer_id, created_at);
CREATE INDEX idx_order_items_menu ON order_items (menu_item_id, order_id);
CREATE INDEX idx_stock_ledger_item_time ON stock_ledger (inventory_item_id, occurred_at);
CREATE INDEX idx_labor_loc_date ON labor_cost_entries (location_id, shift_date);
CREATE INDEX idx_audit_loc_time ON audit_logs (location_id, occurred_at);
