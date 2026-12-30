use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PendingUpload {
    pub file_path: String,
    pub visibility: String,
    pub password: Option<String>,
    pub domain: Option<String>,
    pub last_error: String,
    pub attempts: u32,
    pub timestamp: u64,
}

fn get_queue_path() -> Result<PathBuf, String> {
    let dir = crate::common::config::get_config_dir()?;
    Ok(dir.join("retry_queue.json"))
}

pub fn load_retry_queue() -> Result<Vec<PendingUpload>, String> {
    let path = get_queue_path()?;
    if !path.exists() {
        return Ok(vec![]);
    }
    let content = std::fs::read_to_string(&path)
        .map_err(|e| format!("Failed to read retry queue: {}", e))?;
    serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse retry queue: {}", e))
}

pub fn save_retry_queue(queue: &[PendingUpload]) -> Result<(), String> {
    let path = get_queue_path()?;
    let tmp = path.with_extension("json.tmp");
    let json = serde_json::to_string_pretty(queue)
        .map_err(|e| format!("Failed to serialize retry queue: {}", e))?;
    std::fs::write(&tmp, json)
        .map_err(|e| format!("Failed to write temp retry queue: {}", e))?;
    std::fs::rename(&tmp, &path)
        .map_err(|e| format!("Failed to atomically save retry queue: {}", e))?;
    Ok(())
}

pub fn enqueue_failed_upload(item: PendingUpload) -> Result<(), String> {
    let mut queue = load_retry_queue().unwrap_or_default();
    queue.retain(|q| q.file_path != item.file_path);
    queue.insert(0, item);
    if queue.len() > 50 {
        queue.truncate(50);
    }
    save_retry_queue(&queue)
}

pub fn remove_from_retry_queue(file_path: &str) -> Result<(), String> {
    let mut queue = load_retry_queue().unwrap_or_default();
    queue.retain(|q| q.file_path != file_path);
    save_retry_queue(&queue)
}
