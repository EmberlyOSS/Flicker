import { useState, useRef, useEffect } from 'react'
import { Camera, ChevronDown, Crosshair, Monitor, Layers, ClipboardPaste, Timer } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { NotificationCenter } from '../notifications'
import { SETTINGS_TAB_KEY } from '../settings/SettingsPage'
import { AppNotification } from '../../types'

export function Header() {
    const {
        isLoggedIn,
        setShowLogin,
        takeFullscreenScreenshot,
        takeAllMonitorsScreenshot,
        uploadClipboardImage,
        setShowRegionSelector,
        notifications,
        setActivePage,
    } = useApp()
    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!menuOpen) return
        const onClick = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false)
            }
        }
        window.addEventListener('mousedown', onClick)
        return () => window.removeEventListener('mousedown', onClick)
    }, [menuOpen])

    const handleAction = (actionId: string, notification: AppNotification) => {
        notifications.markAsRead(notification.id)
        if (actionId === 'update-now') {
            sessionStorage.setItem(SETTINGS_TAB_KEY, 'application')
            setActivePage('settings')
        }
    }

    return (
        <header className="relative z-30 hidden items-center border-b border-border/70 bg-card/60 px-6 py-3 backdrop-blur-xl lg:flex lg:justify-end">
            <div className="flex items-center gap-3">
                <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                        isLoggedIn ? 'border-emerald-500/20 bg-emerald-500/10' : 'border-border/70 bg-secondary/50'
                    }`}
                >
                    <div className={`w-2 h-2 rounded-full ${isLoggedIn ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
                    <span className={`text-xs ${isLoggedIn ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                        {isLoggedIn ? 'Connected' : 'Disconnected'}
                    </span>
                </div>

                <NotificationCenter
                    notifications={notifications.activeNotifications}
                    unreadCount={notifications.unreadCount}
                    onMarkAsRead={notifications.markAsRead}
                    onMarkAllAsRead={notifications.markAllAsRead}
                    onDismiss={notifications.dismissNotification}
                    onDelete={notifications.deleteNotification}
                    onClearAll={notifications.clearAll}
                    onAction={handleAction}
                />

                {isLoggedIn ? (
                    <div className="relative flex items-stretch h-9" ref={menuRef}>
                        <button
                            onClick={takeFullscreenScreenshot}
                            className="flex items-center gap-2 h-full pl-4 pr-3 text-sm font-medium transition-colors rounded-l-lg bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            <Camera size={16} />
                            Capture
                        </button>
                        <button
                            onClick={() => setMenuOpen(v => !v)}
                            aria-label="More capture modes"
                            className="flex items-center justify-center h-full px-2.5 transition-colors rounded-r-lg border-l border-primary-foreground/20 bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            <ChevronDown size={16} />
                        </button>
                        {menuOpen && (
                            <div className="absolute right-0 top-full mt-2 w-48 py-1 rounded-lg border border-border bg-card shadow-xl z-50">
                                <button
                                    onClick={() => { setMenuOpen(false); setShowRegionSelector(true) }}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-foreground hover:bg-secondary/70 transition-colors"
                                >
                                    <Crosshair size={14} className="text-primary" />
                                    Capture Region
                                </button>
                                <button
                                    onClick={() => { setMenuOpen(false); takeFullscreenScreenshot() }}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-foreground hover:bg-secondary/70 transition-colors"
                                >
                                    <Monitor size={14} className="text-primary" />
                                    Fullscreen
                                </button>
                                <button
                                    onClick={() => { setMenuOpen(false); takeAllMonitorsScreenshot() }}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-foreground hover:bg-secondary/70 transition-colors"
                                >
                                    <Layers size={14} className="text-primary" />
                                    All Monitors
                                </button>
                                <button
                                    onClick={() => { setMenuOpen(false); uploadClipboardImage() }}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-foreground hover:bg-secondary/70 transition-colors"
                                >
                                    <ClipboardPaste size={14} className="text-primary" />
                                    Upload Clipboard
                                </button>
                                <div className="my-1 border-t border-border/60" />
                                <button
                                    onClick={() => { setMenuOpen(false); setTimeout(takeFullscreenScreenshot, 3000) }}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-foreground hover:bg-secondary/70 transition-colors"
                                >
                                    <Timer size={14} className="text-primary" />
                                    Capture in 3s
                                </button>
                                <button
                                    onClick={() => { setMenuOpen(false); setTimeout(takeFullscreenScreenshot, 5000) }}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-foreground hover:bg-secondary/70 transition-colors"
                                >
                                    <Timer size={14} className="text-primary" />
                                    Capture in 5s
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <button
                        onClick={() => setShowLogin(true)}
                        className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground"
                    >
                        Sign In
                    </button>
                )}
            </div>
        </header>
    )
}
