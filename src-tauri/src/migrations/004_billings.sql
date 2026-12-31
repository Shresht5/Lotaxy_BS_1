CREATE TABLE IF NOT EXISTS billings (
    document_id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_type TEXT NOT NULL, -- 'PI'
    document_number TEXT UNIQUE NOT NULL, -- 'PI-2026-01'
    parent_document_id INTEGER, -- 'que-2026-12'
    party_name TEXT,
    party_company_name TEXT,
    document_date TEXT NOT NULL,
    due_date TEXT, -- exp
    reference_number TEXT, -- other party po
    place_of_supply TEXT, -- 'state','national','international'
    units TEXT , -- Stored as JSON string
    subtotal REAL NOT NULL DEFAULT 0.0,
    discount_amount REAL DEFAULT 0.0,
    tax_amount REAL NOT NULL DEFAULT 0.0,
    grand_total REAL NOT NULL DEFAULT 0.0,
    amount_paid REAL NOT NULL DEFAULT 0.0,
    status TEXT DEFAULT 'Draft',
    notes TEXT,
    terms_and_conditions TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_document_id) REFERENCES billings(document_id) ON DELETE SET NULL
);