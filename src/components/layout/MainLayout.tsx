import { ReactNode, useState } from 'react'
import { Upload, History, BarChart3, Link2, PanelLeft } from 'lucide-react'
import { Sidebar, NavItem } from '../ui/Static/Sidebar'
import { MobileSidebar } from '../ui/Static/MobileSidebar'
import { Header } from './Header'
import { useApp } from '../../context/AppContext'

interface MainLayoutProps {
    children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
    const { config, history, activePage, setActivePage, handleLogout, isLoggedIn, setShowLogin } = useApp()
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        try { return localStorage.getItem('flicker_sidebar_collapsed') === 'true' } catch { return false }
    })

    const toggleSidebar = () => {
        setSidebarCollapsed(prev => {
            const next = !prev
            try { localStorage.setItem('flicker_sidebar_collapsed', String(next)) } catch {}
            return next
        })
    }

    const navItems: NavItem[] = [
        { id: 'upload', label: 'Upload', icon: <Upload size={16} /> },
        { id: 'history', label: 'History', icon: <History size={16} />, badge: history.length > 0 ? history.length : undefined },
        { id: 'shorten', label: 'Shorten', icon: <Link2 size={16} /> },
        { id: 'analytics', label: 'Stats', icon: <BarChart3 size={16} /> },
    ]

    return (
        <div className="flex flex-col flex-1 overflow-hidden lg:flex-row">
            <div
                className={`hidden lg:flex lg:flex-col overflow-hidden transition-[width] duration-200 ease-out shrink-0 bg-card/60 border-r border-border/70 ${
                    sidebarCollapsed ? 'w-0 border-r-0' : 'w-auto'
                }`}
            >
                <div className="h-9 shrink-0 w-full" data-tauri-drag-region />
                <div className="flex-1 min-h-0 flex">
                    <Sidebar
                        activeNav={activePage}
                        onNavChange={(id) => setActivePage(id as any)}
                        navItems={navItems}
                        username={config?.user?.name || config?.user?.email || undefined}
                        onLogout={handleLogout}
                        showLogout={isLoggedIn}
                    />
                </div>
            </div>

            <div className="hidden lg:flex fixed top-1.5 left-[78px] z-40 items-center gap-2 pointer-events-auto">
                <button
                    type="button"
                    onClick={toggleSidebar}
                    title={sidebarCollapsed ? 'Show Sidebar' : 'Hide Sidebar'}
                    aria-label={sidebarCollapsed ? 'Show Sidebar' : 'Hide Sidebar'}
                    className="flex items-center justify-center w-7 h-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
                >
                    <PanelLeft size={18} />
                </button>
                {sidebarCollapsed && (
                    <span className="text-sm font-semibold text-foreground/90 select-none" data-tauri-drag-region>
                        Flicker
                    </span>
                )}
            </div>

            <div className="lg:hidden shrink-0">
                <div className="h-7 w-full bg-card/60" data-tauri-drag-region />
                <MobileSidebar
                    activeNav={activePage}
                    onNavChange={(id) => setActivePage(id as any)}
                    navItems={navItems}
                    username={config?.user?.name || config?.user?.email || undefined}
                    onLogout={handleLogout}
                    showLogout={isLoggedIn}
                    isLoggedIn={isLoggedIn}
                    onLogin={() => setShowLogin(true)}
                    uploadCount={history.length}
                />
            </div>

            <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
                <Header />
                <main className="flex-1 p-3 overflow-auto lg:p-6">
                    <div className="max-w-4xl mx-auto lg:max-w-6xl">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}
