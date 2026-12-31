CREATE TABLE IF NOT EXISTS products (
    product_id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT UNIQUE NOT NULL,  -- 'pro-000112'
    barcode TEXT UNIQUE,
    product_name TEXT NOT NULL,
    description TEXT,
    category_id INTEGER,
    stocks INTEGER NOT NULL DEFAULT 0,
    hsn_sac_code TEXT,
    tax_rate REAL DEFAULT 0.0,
    cost_price REAL NOT NULL DEFAULT 0.0,
    selling_price REAL NOT NULL DEFAULT 0.0,
    reorder_level INTEGER DEFAULT 10, --  reminder stock
    status TEXT DEFAULT 'Active',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);