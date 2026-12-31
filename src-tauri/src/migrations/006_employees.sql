CREATE TABLE IF NOT EXISTS employees (
    employee_id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone_number TEXT,
    date_of_birth TEXT,
    gender TEXT,
    discription TEXT,
    hire_date TEXT NOT NULL,
    department TEXT,
    designation TEXT,
    employment_type TEXT DEFAULT 'Full-Time',
    status TEXT DEFAULT 'Active',
    base_salary REAL,
    work_mode TEXT DEFAULT 'Office',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);