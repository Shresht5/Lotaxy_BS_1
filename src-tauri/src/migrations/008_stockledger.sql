CREATE TABLE IF NOT EXISTS stockledger (
    stockledger_id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_number TEXT UNIQUE NOT NULL,
    product_id INTEGER,
    warehouse TEXT,
    movement_type TEXT NOT NULL,
    status TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_cost REAL DEFAULT 0.0,
    party_id INTEGER,
    transaction_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expected_date TEXT,
    tracking_number TEXT,
    remarks TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE SET NULL,
    FOREIGN KEY (party_id) REFERENCES parties(party_id) ON DELETE SET NULL
);