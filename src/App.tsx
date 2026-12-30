import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MainLayout } from './components/layout';
import { PageRouter } from './components/pages';
import { LoginOverlay, ScreenshotToast, CaptureHud, RegionSelector, GlobalRegionOverlay, PermissionsModal } from './components/overlays';
import { SplashScreen } from './components/shared/SplashScreen';
import './App.css';

function OverlayRouter() {
  const [isOverlay, setIsOverlay] = useState<boolean | null>(null);

  useEffect(() => {

    const params = new URLSearchParams(window.location.search);
    if (params.get('overlay') === 'region') {
      setIsOverlay(true);
      return;
    }

    const checkLabel = async () => {
      try {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        const win = getCurrentWindow();
        const label = win.label;
        if (label.startsWith('region-overlay')) {
          setIsOverlay(true);
        } else {
          setIsOverlay(false);
        }
      } catch {
        setIsOverlay(false);
      }
    };
    checkLabel();
  }, []);

  if (isOverlay === null) {

    return <div style={{ background: 'transparent' }} />;
  }

  if (isOverlay) {

    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    return <GlobalRegionOverlay />;
  }

  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

function AppContent() {
  const { config, screenshotStatus, showRegionSelector, setShowRegionSelector, captureAndUploadRegion, showPermissionsModal } = useApp();
  const [showSplash, setShowSplash] = useState(true);
  const [lastCapture, setLastCapture] = useState<{ url: string; name?: string; screenshot_path?: string } | null>(null);

  useEffect(() => {
    if (config) {
      setShowSplash(false);
    }
  }, [config]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    import('@tauri-apps/api/event').then(({ listen }) => {
      listen<{ url: string; name?: string; screenshot_path?: string }>('upload-complete', (event) => {
        if (event.payload?.url) {
          setLastCapture(event.payload);
        }
      }).then(fn => { unlisten = fn; });
    }).catch(() => {});
    return () => { unlisten?.(); };
  }, []);

  if (!config) {
    return (
      <div className="flex items-center justify-center h-screen bg-background text-foreground">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {!showSplash && showPermissionsModal && <PermissionsModal />}
      <LoginOverlay />

      <MainLayout>
        <PageRouter />
      </MainLayout>

      <ScreenshotToast status={screenshotStatus} />

      {lastCapture && (
        <CaptureHud
          previewSrc={lastCapture.url.endsWith('/raw') ? lastCapture.url : `${lastCapture.url.replace(/\/+$/, '')}/raw`}
          title={lastCapture.name || 'Screenshot uploaded'}
          url={lastCapture.url}
          localPath={lastCapture.screenshot_path}
          onOpenUrl={(url) => {
            import('@tauri-apps/plugin-opener').then(({ openUrl }) => openUrl(url)).catch(() => window.open(url, '_blank'));
          }}
          onRevealInFinder={(path) => {
            import('@tauri-apps/api/core').then(({ invoke }) => invoke('reveal_in_finder', { path })).catch(() => {});
          }}
          onQuickLook={(path) => {
            import('@tauri-apps/api/core').then(({ invoke }) => invoke('quick_look_file', { path })).catch(() => {});
          }}
          onOcr={async (path) => {
            try {
              const { invoke } = await import('@tauri-apps/api/core');
              const text = await invoke<string>('ocr_image', { path });
              if (text) {
                await navigator.clipboard.writeText(text);
              }
            } catch {
              // OCR unavailable or failed
            }
          }}
          onDismiss={() => setLastCapture(null)}
        />
      )}

      {showRegionSelector && (
        <RegionSelector
          onSelect={async (region) => {
            setShowRegionSelector(false)
            await captureAndUploadRegion(region.x, region.y, region.width, region.height)
          }}
          onCancel={() => setShowRegionSelector(false)}
        />
      )}
    </div>
  );
}

function App() {
  return <OverlayRouter />;
}

export default App;
