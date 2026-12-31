CREATE TABLE IF NOT EXISTS partiesfu (
    followup_id INTEGER PRIMARY KEY AUTOINCREMENT,
    party_name TEXT NOT NULL,
    party_id INTEGER,
    activity_type TEXT NOT NULL,
    subject TEXT NOT NULL,
    notes TEXT,
    scheduled_at TEXT NOT NULL, -- Store ISO format: 'YYYY-MM-DD HH:MM:SS'
    location_or_link TEXT,
    status TEXT DEFAULT 'Scheduled',
    outcome TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (party_id) REFERENCES parties(party_id) ON DELETE SET NULL
);