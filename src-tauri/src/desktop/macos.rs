use tauri::Emitter;

#[cfg(target_os = "macos")]
#[link(name = "CoreGraphics", kind = "framework")]
extern "C" {
    fn CGPreflightScreenCaptureAccess() -> bool;
    fn CGRequestScreenCaptureAccess() -> bool;
}

#[cfg(target_os = "macos")]
#[link(name = "ApplicationServices", kind = "framework")]
extern "C" {
    fn AXIsProcessTrusted() -> bool;
}

pub fn is_admin() -> bool {
    #[cfg(unix)]
    {
        unsafe { libc::geteuid() == 0 }
    }
    #[cfg(not(unix))]
    false
}

pub fn request_elevation(window: &tauri::WebviewWindow) {
    if !is_admin() {
        let _ = window.emit(
            "admin_warning",
            serde_json::json!({
                "message": "This application works best with elevated privileges.",
                "required": false
            }),
        );
    }
}

pub fn get_os_version() -> String {
    #[cfg(target_os = "macos")]
    {
        if let Ok(output) = std::process::Command::new("/usr/bin/sw_vers")
            .arg("-productVersion")
            .output()
        {
            if output.status.success() {
                let ver = String::from_utf8_lossy(&output.stdout).trim().to_string();
                if !ver.is_empty() {
                    return format!("macOS {}", ver);
                }
            }
        }
    }
    "macOS".to_string()
}

#[cfg(target_os = "macos")]
pub fn has_screen_recording_permission() -> bool {
    unsafe { CGPreflightScreenCaptureAccess() }
}

#[cfg(not(target_os = "macos"))]
pub fn has_screen_recording_permission() -> bool {
    true
}

#[cfg(target_os = "macos")]
pub fn request_screen_recording_permission() -> bool {
    unsafe { CGRequestScreenCaptureAccess() }
}

#[cfg(not(target_os = "macos"))]
pub fn request_screen_recording_permission() -> bool {
    true
}

pub fn open_screen_recording_settings() {
    #[cfg(target_os = "macos")]
    {
        let urls = [
            "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture",
            "x-apple.systempreferences:com.apple.preference.security?Privacy",
        ];
        for url in urls {
            if std::process::Command::new("open")
                .arg(url)
                .spawn()
                .is_ok()
            {
                break;
            }
        }
    }
}

#[cfg(target_os = "macos")]
pub fn has_accessibility_permission() -> bool {
    unsafe { AXIsProcessTrusted() }
}

#[cfg(not(target_os = "macos"))]
pub fn has_accessibility_permission() -> bool {
    true
}

pub fn open_accessibility_settings() {
    #[cfg(target_os = "macos")]
    {
        let urls = [
            "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility",
            "x-apple.systempreferences:com.apple.preference.security?Privacy",
        ];
        for url in urls {
            if std::process::Command::new("open").arg(url).spawn().is_ok() {
                break;
            }
        }
    }
}

pub fn is_background_enabled(app: &tauri::AppHandle) -> bool {
    #[cfg(target_os = "macos")]
    {
        use tauri_plugin_autostart::ManagerExt;
        app.autolaunch().is_enabled().unwrap_or(false)
    }
    #[cfg(not(target_os = "macos"))]
    {

        use tauri_plugin_autostart::ManagerExt;
        app.autolaunch().is_enabled().unwrap_or(true)
    }
}

pub fn enable_background(app: &tauri::AppHandle) -> Result<bool, String> {
    use tauri_plugin_autostart::ManagerExt;
    app.autolaunch()
        .enable()
        .map_err(|e| e.to_string())?;
    Ok(app.autolaunch().is_enabled().unwrap_or(false))
}

pub fn disable_background(app: &tauri::AppHandle) -> Result<bool, String> {
    use tauri_plugin_autostart::ManagerExt;
    app.autolaunch()
        .disable()
        .map_err(|e| e.to_string())?;
    Ok(!app.autolaunch().is_enabled().unwrap_or(true))
}

pub fn open_background_settings() {
    #[cfg(target_os = "macos")]
    {

        let urls = [
            "x-apple.systempreferences:com.apple.LoginItems-Settings.extension",
            "x-apple.systempreferences:com.apple.preference.general?LoginItems",
            "x-apple.systempreferences:com.apple.preference.security?Privacy",
        ];
        for url in urls {
            if std::process::Command::new("open").arg(url).spawn().is_ok() {
                break;
            }
        }
    }
    #[cfg(not(target_os = "macos"))]
    {

    }
}

#[allow(dead_code)]
pub fn reveal_in_finder(path: &str) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        let status = std::process::Command::new("/usr/bin/open")
            .args(["-R", path])
            .status()
            .map_err(|e| format!("Failed to reveal file in Finder: {}", e))?;
        if !status.success() {
            return Err("Finder failed to reveal the requested file".to_string());
        }
        Ok(())
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = path;
        Err("reveal_in_finder is only supported on macOS".to_string())
    }
}

pub fn quick_look_file(path: &str) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("/usr/bin/qlmanage")
            .args(["-p", path])
            .spawn()
            .map_err(|e| format!("Failed to open Quick Look: {}", e))?;
        Ok(())
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = path;
        Err("quick_look_file is only supported on macOS".to_string())
    }
}

pub fn ocr_image(path: &str) -> Result<String, String> {
    #[cfg(target_os = "macos")]
    {
        let escaped_path = path.replace('\\', "\\\\").replace('"', "\\\"");
        let script = format!(
            r#"
import Foundation
import Vision
import AppKit

let imagePath = "{}"
guard let image = NSImage(contentsOfFile: imagePath),
      let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {{
    fputs("Failed to load image\n", stderr)
    exit(2)
}}
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.usesLanguageCorrection = true
let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
try handler.perform([request])
let lines = (request.results ?? []).compactMap {{ $0.topCandidates(1).first?.string }}
print(lines.joined(separator: "\n"))
"#,
            escaped_path
        );
        let output = std::process::Command::new("/usr/bin/swift")
            .args(["-e", &script])
            .output()
            .map_err(|e| format!("Failed to run Vision OCR: {}", e))?;
        if !output.status.success() {
            return Err(format!(
                "Vision OCR failed: {}",
                String::from_utf8_lossy(&output.stderr).trim()
            ));
        }
        Ok(String::from_utf8_lossy(&output.stdout).trim().to_string())
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = path;
        Err("ocr_image is only supported on macOS".to_string())
    }
}

pub fn detect_qr_codes(path: &str) -> Result<Vec<String>, String> {
    #[cfg(target_os = "macos")]
    {
        let escaped_path = path.replace('\\', "\\\\").replace('"', "\\\"");
        let script = format!(
            r#"
import Foundation
import Vision
import AppKit

let imagePath = "{}"
guard let image = NSImage(contentsOfFile: imagePath),
      let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {{
    fputs("Failed to load image\n", stderr)
    exit(2)
}}
let request = VNDetectBarcodesRequest()
let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
try handler.perform([request])
let results = (request.results ?? []).compactMap {{ $0.payloadStringValue }}
for item in results {{
    print(item)
}}
"#,
            escaped_path
        );
        let output = std::process::Command::new("/usr/bin/swift")
            .args(["-e", &script])
            .output()
            .map_err(|e| format!("Failed to run Vision QR detection: {}", e))?;
        if !output.status.success() {
            return Err(format!(
                "Vision QR detection failed: {}",
                String::from_utf8_lossy(&output.stderr).trim()
            ));
        }
        let values = String::from_utf8_lossy(&output.stdout)
            .lines()
            .map(|l| l.trim().to_string())
            .filter(|l| !l.is_empty())
            .collect();
        Ok(values)
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = path;
        Err("detect_qr_codes is only supported on macOS".to_string())
    }
}

pub fn share_file(path: &str) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        let escaped_path = path.replace('\\', "\\\\").replace('"', "\\\"");
        let script = format!(
            r#"
import AppKit
import Foundation

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let url = URL(fileURLWithPath: "{}")
let picker = NSSharingServicePicker(items: [url])
let win = NSWindow(contentRect: NSRect(x: NSEvent.mouseLocation.x - 1, y: NSEvent.mouseLocation.y - 1, width: 2, height: 2), styleMask: [.borderless], backing: .buffered, defer: false)
win.isOpaque = false
win.backgroundColor = .clear
win.level = .floating
win.makeKeyAndOrderFront(nil)
if let view = win.contentView {{
    picker.show(relativeTo: view.bounds, of: view, preferredEdge: .minY)
}}
app.activate(ignoringOtherApps: true)
RunLoop.main.run(until: Date().addingTimeInterval(30))
"#,
            escaped_path
        );
        std::process::Command::new("/usr/bin/swift")
            .args(["-e", &script])
            .spawn()
            .map_err(|e| format!("Failed to open macOS Share sheet: {}", e))?;
        Ok(())
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = path;
        Err("share_file is only supported on macOS".to_string())
    }
}
