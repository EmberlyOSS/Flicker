import { Check, Copy, ExternalLink, X } from 'lucide-react'
import { useState } from 'react'

interface ScreenshotToastProps {
    status: string | null
    url?: string | null
    onOpenUrl?: (url: string) => void
    onDismiss?: () => void
}

export function ScreenshotToast({ status, url, onOpenUrl, onDismiss }: ScreenshotToastProps) {
    const [copied, setCopied] = useState(false)

    if (!status) return null

    const handleCopy = async () => {
        if (!url) return
        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
        } catch {
            // Clipboard write may fail if window lacks focus
        }
    }

    return (
        <div className="fixed z-50 bottom-4 left-4 animate-slide-up">
            <div className="flex items-center gap-3 px-4 py-3 border glass-card border-primary/30 shadow-lg">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
                <span className="text-sm text-foreground">{status}</span>
                {url && (
                    <div className="flex items-center gap-1 ml-1 pl-2 border-l border-white/10">
                        <button
                            type="button"
                            onClick={handleCopy}
                            title="Copy URL"
                            className="p-1 rounded hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        {onOpenUrl && (
                            <button
                                type="button"
                                onClick={() => onOpenUrl(url)}
                                title="Open URL"
                                className="p-1 rounded hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                )}
                {onDismiss && (
                    <button
                        type="button"
                        onClick={onDismiss}
                        title="Dismiss"
                        className="p-1 rounded hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>
        </div>
    )
}
