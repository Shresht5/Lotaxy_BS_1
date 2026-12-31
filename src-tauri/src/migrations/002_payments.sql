CREATE TABLE IF NOT EXISTS payments (
    payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    voucher_number TEXT UNIQUE, -- 'pay-20111202001'
    direction BOOLEAN NOT NULL DEFAULT 'true', -- true = 'IN' (Receipt), false = 'OUT' (Payment)
    company_account TEXT, -- company account no.
    party_id INTEGER,
    party_account TEXT, -- party account no.
    payment_date TEXT NOT NULL, -- Store ISO format: 'YYYY-MM-DD'
    amount REAL NOT NULL,
    payment_mode TEXT NOT NULL,
    transaction_ref TEXT, -- 'PI-20111202001',
    category TEXT NOT NULL, -- 'pi'
    reason TEXT, 
    status TEXT DEFAULT 'Cleared',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (party_id) REFERENCES parties(party_id) ON DELETE SET NULL
);