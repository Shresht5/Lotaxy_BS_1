CREATE TABLE IF NOT EXISTS parties (
    party_id INTEGER PRIMARY KEY AUTOINCREMENT,
    party_type TEXT NOT NULL DEFAULT 'CUSTOMER', -- 'CUSTOMER', 'VENDOR', 'BOTH'
    name TEXT NOT NULL,
    company_name TEXT,
    gstin TEXT,
    phone TEXT,
    email TEXT,
    billing_address TEXT,
    discription TEXT,
    credit REAL DEFAULT 0.0, -- party need to pay
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);