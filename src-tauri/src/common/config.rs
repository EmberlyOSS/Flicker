use std::path::PathBuf;
use serde::{Deserialize, Serialize};

fn default_fps() -> u32 { 30 }
fn default_max_duration() -> u32 { 600 }
fn default_record_video() -> String {
    if cfg!(target_os = "macos") { "Super+Shift+R" } else { "Control+Alt+R" }.to_string()
}
fn default_true() -> bool { true }
fn default_close_action() -> String { "tray".to_string() }
pub const DEFAULT_OPEN_APP_HOTKEY: &str = "Control+Alt+F";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    #[serde(alias = "uploadToken", default)]
    pub upload_token: String,
    #[serde(alias = "uploadUrl")]
    pub upload_url: Option<String>,
    pub visibility: String,
    pub password: Option<String>,
    #[serde(alias = "autoUpload", default)]
    pub auto_upload: bool,
    #[serde(alias = "defaultNotification", default)]
    pub default_notification: bool,

    #[serde(default, alias = "appearance")]
    pub appearance: AppearanceConfig,

    #[serde(default, alias = "behavior")]
    pub behavior: BehaviorConfig,

    #[serde(default, alias = "capture")]
    pub capture: CaptureConfig,

    #[serde(default, alias = "hotkeys")]
    pub hotkeys: HotkeyConfig,

    #[serde(default, alias = "video")]
    pub video: VideoConfig,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppearanceConfig {
    pub theme: String,
    #[serde(alias = "backgroundOpacity", default)]
    pub background_opacity: f32,
    #[serde(alias = "fontScale", default)]
    pub font_scale: String,
    #[serde(default, alias = "customColors")]
    pub custom_colors: Option<CustomColors>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CustomColors {
    pub primary: String,
    pub secondary: String,
    pub background: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BehaviorConfig {
    #[serde(alias = "postUploadAction", default)]
    pub post_upload_action: String,
    #[serde(alias = "clipboardFormat", default)]
    pub clipboard_format: String,
    #[serde(alias = "playSound", default)]
    pub play_sound: bool,
    #[serde(alias = "startAtLogin", default)]
    pub start_at_login: bool,
    /// "tray" keeps Flicker running in the tray or menu bar, "minimize" sends it to the taskbar or Dock, "quit" exits.
    #[serde(alias = "closeAction", default = "default_close_action")]
    pub close_action: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CaptureConfig {
    pub format: String,
    pub quality: u32,
    pub delay: u32,
    #[serde(alias = "filenamePattern", default)]
    pub filename_pattern: String,
    #[serde(alias = "saveLocally", default)]
    pub save_locally: bool,
    #[serde(alias = "includeCursor", default)]
    pub include_cursor: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HotkeyConfig {
    #[serde(alias = "screenshotFullscreen", default)]
    pub screenshot_fullscreen: String,
    #[serde(alias = "screenshotRegion", default)]
    pub screenshot_region: String,
    #[serde(alias = "screenshotAllMonitors", default)]
    pub screenshot_all_monitors: String,
    #[serde(alias = "uploadClipboard", default)]
    pub upload_clipboard: String,
    #[serde(alias = "openApp", default)]
    pub open_app: String,
    #[serde(alias = "recordVideo", default = "default_record_video")]
    pub record_video: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VideoConfig {
    #[serde(alias = "includeSystemAudio", default = "default_true")]
    pub include_system_audio: bool,
    #[serde(alias = "includeMic", default)]
    pub include_mic: bool,
    #[serde(alias = "showClicks", default)]
    pub show_clicks: bool,
    #[serde(default = "default_fps", alias = "fps")]
    pub fps: u32,
    #[serde(default = "default_max_duration", alias = "maxDurationSecs")]
    pub max_duration_secs: u32,
    #[serde(alias = "autoUpload", default = "default_true")]
    pub auto_upload: bool,
}

impl Default for AppearanceConfig {
    fn default() -> Self {
        Self {
            theme: "dark".to_string(),
            background_opacity: 0.95,
            font_scale: "medium".to_string(),
            custom_colors: None,
        }
    }
}

impl Default for BehaviorConfig {
    fn default() -> Self {
        Self {
            post_upload_action: "copy".to_string(),
            clipboard_format: "url".to_string(),
            play_sound: true,
            start_at_login: false,
            close_action: default_close_action(),
        }
    }
}

impl Default for CaptureConfig {
    fn default() -> Self {
        Self {
            format: "png".to_string(),
            quality: 100,
            delay: 0,
            filename_pattern: "Screenshot_%Y-%m-%d_%H-%M-%S".to_string(),
            save_locally: false,
            include_cursor: true,
        }
    }
}

impl Default for VideoConfig {
    fn default() -> Self {
        Self {
            include_system_audio: true,
            include_mic: false,
            show_clicks: false,
            fps: default_fps(),
            max_duration_secs: default_max_duration(),
            auto_upload: true,
        }
    }
}

impl Default for HotkeyConfig {
    fn default() -> Self {
        if cfg!(target_os = "macos") {
            Self {
                screenshot_fullscreen: "Super+Shift+S".to_string(),
                screenshot_region: "Super+Shift+X".to_string(),
                screenshot_all_monitors: "Super+Shift+A".to_string(),
                upload_clipboard: "Super+Alt+U".to_string(),
                open_app: "Super+Alt+F".to_string(),
                record_video: default_record_video(),
            }
        } else {
            Self {
                screenshot_fullscreen: "Control+Shift+S".to_string(),
                screenshot_region: "Control+Shift+X".to_string(),
                screenshot_all_monitors: "Control+Shift+A".to_string(),
                upload_clipboard: "Control+Alt+U".to_string(),
                open_app: DEFAULT_OPEN_APP_HOTKEY.to_string(),
                record_video: default_record_video(),
            }
        }
    }
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            upload_token: String::new(),
            upload_url: Some("https://embrly.ca".to_string()),
            visibility: "PUBLIC".to_string(),
            password: None,
            auto_upload: true,
            default_notification: true,
            appearance: AppearanceConfig::default(),
            behavior: BehaviorConfig::default(),
            capture: CaptureConfig::default(),
            hotkeys: HotkeyConfig::default(),
            video: VideoConfig::default(),
        }
    }
}

pub fn get_config_dir() -> Result<PathBuf, String> {
    let config_dir = dirs::config_dir()
        .ok_or("Could not find config directory")?
        .join("Emberly")
        .join("Flicker");

    if !config_dir.exists() {
        std::fs::create_dir_all(&config_dir)
            .map_err(|e| format!("Failed to create config directory: {}", e))?;
    }

    Ok(config_dir)
}

#[cfg(target_os = "macos")]
const KEYCHAIN_SERVICE: &str = "ca.embrly.flicker";
#[cfg(target_os = "macos")]
const KEYCHAIN_ACCOUNT: &str = "upload_token";
#[cfg(target_os = "macos")]
static KEYCHAIN_TOKEN_CACHE: once_cell::sync::Lazy<std::sync::Mutex<Option<String>>> =
    once_cell::sync::Lazy::new(|| std::sync::Mutex::new(None));

#[cfg(target_os = "macos")]
fn keychain_get_token() -> Option<String> {
    if let Ok(guard) = KEYCHAIN_TOKEN_CACHE.lock() {
        if let Some(cached) = guard.as_ref() {
            return if cached.is_empty() { None } else { Some(cached.clone()) };
        }
    }
    let output = std::process::Command::new("/usr/bin/security")
        .args([
            "find-generic-password",
            "-s",
            KEYCHAIN_SERVICE,
            "-a",
            KEYCHAIN_ACCOUNT,
            "-w",
        ])
        .output()
        .ok()?;
    let token = if output.status.success() {
        String::from_utf8_lossy(&output.stdout).trim().to_string()
    } else {
        String::new()
    };
    if let Ok(mut guard) = KEYCHAIN_TOKEN_CACHE.lock() {
        *guard = Some(token.clone());
    }
    if token.is_empty() {
        None
    } else {
        Some(token)
    }
}

#[cfg(target_os = "macos")]
fn keychain_set_token(token: &str) -> Result<(), String> {
    if token.is_empty() {
        let _ = std::process::Command::new("/usr/bin/security")
            .args([
                "delete-generic-password",
                "-s",
                KEYCHAIN_SERVICE,
                "-a",
                KEYCHAIN_ACCOUNT,
            ])
            .output();
        if let Ok(mut guard) = KEYCHAIN_TOKEN_CACHE.lock() {
            *guard = Some(String::new());
        }
        return Ok(());
    }

    let output = std::process::Command::new("/usr/bin/security")
        .args([
            "add-generic-password",
            "-U",
            "-s",
            KEYCHAIN_SERVICE,
            "-a",
            KEYCHAIN_ACCOUNT,
            "-w",
            token,
        ])
        .output()
        .map_err(|e| format!("Failed to run security command: {}", e))?;

    if !output.status.success() {
        return Err(format!(
            "Failed to store upload token in macOS Keychain: {}",
            String::from_utf8_lossy(&output.stderr).trim()
        ));
    }
    if let Ok(mut guard) = KEYCHAIN_TOKEN_CACHE.lock() {
        *guard = Some(token.to_string());
    }
    Ok(())
}

pub fn load_config() -> Result<AppConfig, String> {
    let config_dir = get_config_dir()?;
    let config_path = config_dir.join("config.json");

    if !config_path.exists() {
        let mut cfg = AppConfig::default();
        #[cfg(target_os = "macos")]
        if let Some(token) = keychain_get_token() {
            cfg.upload_token = token;
        }
        crate::flog!("load_config: no file at {:?}, using default (token_len={})", config_path, cfg.upload_token.len());
        return Ok(cfg);
    }

    let content = std::fs::read_to_string(&config_path)
        .map_err(|e| format!("Failed to read config file: {}", e))?;
    crate::flog!("load_config: read {} bytes from {:?}", content.len(), config_path);

    let mut cfg: AppConfig = serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse config file: {}", e))?;

    #[cfg(target_os = "macos")]
    {
        if cfg.upload_token.is_empty() {
            if let Some(token) = keychain_get_token() {
                cfg.upload_token = token;
            }
        } else {
            // Migrate existing plaintext token into macOS Keychain and strip it from config.json.
            if let Err(e) = keychain_set_token(&cfg.upload_token) {
                crate::flog_err!("load_config: failed to migrate token to Keychain: {}", e);
            } else {
                let mut scrubbed = cfg.clone();
                scrubbed.upload_token.clear();
                if let Ok(json) = serde_json::to_string_pretty(&scrubbed) {
                    let _ = std::fs::write(&config_path, json);
                }
                crate::flog!("load_config: migrated upload_token to macOS Keychain");
            }
        }
    }

    crate::flog!("load_config: token_len={} hotkeys: fullscreen='{}' region='{}' record_video='{}' video: sys_audio={} mic={} fps={}",
        cfg.upload_token.len(), cfg.hotkeys.screenshot_fullscreen, cfg.hotkeys.screenshot_region, cfg.hotkeys.record_video,
        cfg.video.include_system_audio, cfg.video.include_mic, cfg.video.fps);
    Ok(cfg)
}

pub fn save_config(config: &AppConfig) -> Result<(), String> {
    let config_dir = get_config_dir()?;
    let config_path = config_dir.join("config.json");

    #[cfg(target_os = "macos")]
    let to_write = {
        keychain_set_token(&config.upload_token)?;
        let mut scrubbed = config.clone();
        scrubbed.upload_token.clear();
        scrubbed
    };

    #[cfg(not(target_os = "macos"))]
    let to_write = config.clone();

    let json = serde_json::to_string_pretty(&to_write)
        .map_err(|e| format!("Failed to serialize config: {}", e))?;
    crate::flog!("save_config: writing {} bytes token_len={} to {:?}", json.len(), config.upload_token.len(), config_path);

    let tmp_path = config_dir.join("config.json.tmp");
    std::fs::write(&tmp_path, json)
        .map_err(|e| format!("Failed to write temp config file: {}", e))?;
    std::fs::rename(&tmp_path, &config_path)
        .map_err(|e| format!("Failed to atomically save config file: {}", e))?;

    crate::flog!("save_config: done");
    Ok(())
}
