use tauri_plugin_sql::{Migration, MigrationKind};

pub fn get_migrations() -> Vec<Migration> {
    vec![
        Migration {
            version: 1,
            description: "create_parties_table",
            sql: include_str!("migrations/001_parties.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "create_payments_tables",
            sql: include_str!("migrations/002_payments.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "create_products_tables",
            sql: include_str!("migrations/003_products.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "create_billings_tables",
            sql: include_str!("migrations/004_billings.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 5,
            description: "create_partiesfu_tables",
            sql: include_str!("migrations/005_partiesfu.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 6,
            description: "create_employees_tables",
            sql: include_str!("migrations/006_employees.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 7,
            description: "create_jobs_tables",
            sql: include_str!("migrations/007_jobs.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 8,
            description: "create_stockledger_tables",
            sql: include_str!("migrations/008_stockledger.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 9,
            description: "create_attendence_tables",
            sql: include_str!("migrations/009_attendence.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 10,
            description: "create_payrolls_tables",
            sql: include_str!("migrations/010_payrolls.sql"),
            kind: MigrationKind::Up,
        },
    ]
}
