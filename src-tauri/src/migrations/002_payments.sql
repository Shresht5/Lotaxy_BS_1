CREATE TABLE IF NOT EXISTS payments (
    payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    voucher_number TEXT UNIQUE,
    direction INTEGER NOT NULL DEFAULT 1, -- 1 = 'IN' (Receipt), 0 = 'OUT' (Payment)
    company_account TEXT,
    party_id INTEGER,
    party_account TEXT,
    payment_date TEXT NOT NULL, -- Store ISO format: 'YYYY-MM-DD'
    amount REAL NOT NULL,
    payment_mode TEXT NOT NULL,
    transaction_ref TEXT,
    category TEXT NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'Cleared',
    created_by INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (party_id) REFERENCES parties(party_id) ON DELETE SET NULL
);