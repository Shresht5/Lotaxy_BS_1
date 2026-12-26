// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
mod migrations;


#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:lotaxy.db", migrations::get_migrations())
                .build(),
        ).plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
