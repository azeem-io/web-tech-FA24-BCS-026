CREATE SCHEMA IF NOT EXISTS coursework;
REVOKE ALL ON SCHEMA coursework FROM PUBLIC;

CREATE TABLE IF NOT EXISTS coursework.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image TEXT NOT NULL,
  genre TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0)
);

CREATE TABLE IF NOT EXISTS coursework.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS coursework.sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES coursework.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON coursework.sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON coursework.sessions(expires_at);

CREATE TABLE IF NOT EXISTS coursework.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES coursework.users(id),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  total_cents INTEGER NOT NULL CHECK (total_cents > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_user_idx ON coursework.orders(user_id);

CREATE TABLE IF NOT EXISTS coursework.order_items (
  order_id UUID NOT NULL REFERENCES coursework.orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES coursework.products(id),
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  PRIMARY KEY (order_id, product_id)
);
CREATE INDEX IF NOT EXISTS order_items_product_idx ON coursework.order_items(product_id);

-- This private schema is used only by our Express server. The database owner
-- used by DATABASE_URL can access these tables; other roles need explicit grants.
ALTER TABLE coursework.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE coursework.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE coursework.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE coursework.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE coursework.order_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA coursework FROM PUBLIC;
