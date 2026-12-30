import { useEffect, useState } from 'react'
import { Check, Copy, ExternalLink, Eye, FolderOpen, ScanText, Trash2, X } from 'lucide-react'

export interface CaptureHudProps {
    previewSrc: string
    title?: string
    url?: string | null
    localPath?: string | null
    autoDismissMs?: number
    onCopyUrl?: (url: string) => void
    onOpenUrl?: (url: string) => void
    onRevealInFinder?: (path: string) => void
    onQuickLook?: (path: string) => void
    onOcr?: (path: string) => Promise<void> | void
    onDelete?: () => void
    onDismiss: () => void
}

export function CaptureHud({
    previewSrc,
    title = 'Screenshot captured',
    url,
    localPath,
    autoDismissMs = 6000,
    onCopyUrl,
    onOpenUrl,
    onRevealInFinder,
    onQuickLook,
    onOcr,
    onDelete,
    onDismiss,
}: CaptureHudProps) {
    const [copied, setCopied] = useState(false)
    const [ocrDone, setOcrDone] = useState(false)
    const [paused, setPaused] = useState(false)

    useEffect(() => {
        if (paused || autoDismissMs <= 0) return
        const timer = setTimeout(onDismiss, autoDismissMs)
        return () => clearTimeout(timer)
    }, [paused, autoDismissMs, onDismiss])

    const handleCopy = async () => {
        if (!url) return
        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            onCopyUrl?.(url)
            setTimeout(() => setCopied(false), 1500)
        } catch {
            // Clipboard write may fail if window lacks focus
        }
    }

    return (
        <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="fixed bottom-4 right-4 z-50 w-72 overflow-hidden rounded-xl border border-border/80 bg-card/95 shadow-2xl backdrop-blur-xl animate-slide-up"
        >
            <div className="relative aspect-video w-full bg-black/40 overflow-hidden">
                <img src={previewSrc} alt={title} decoding="async" className="h-full w-full object-contain" />
                <button
                    type="button"
                    onClick={onDismiss}
                    title="Dismiss"
                    className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white/80 hover:bg-black/80 hover:text-white transition-colors"
                >
                    <X className="w-3.5 h-3.5" />
                </button>
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-t border-border/60">
                <span className="truncate text-xs font-medium text-foreground">{title}</span>
                <div className="flex items-center gap-1 shrink-0">
                    {url && (
                        <button
                            type="button"
                            onClick={handleCopy}
                            title="Copy URL"
                            className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                    )}
                    {url && onOpenUrl && (
                        <button
                            type="button"
                            onClick={() => onOpenUrl(url)}
                            title="Open URL"
                            className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                    )}
                    {localPath && onOcr && (
                        <button
                            type="button"
                            onClick={async () => {
                                await onOcr(localPath)
                                setOcrDone(true)
                                setTimeout(() => setOcrDone(false), 1500)
                            }}
                            title="Copy text (OCR)"
                            className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {ocrDone ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <ScanText className="w-3.5 h-3.5" />}
                        </button>
                    )}
                    {localPath && onQuickLook && (
                        <button
                            type="button"
                            onClick={() => onQuickLook(localPath)}
                            title="Quick Look"
                            className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Eye className="w-3.5 h-3.5" />
                        </button>
                    )}
                    {localPath && onRevealInFinder && (
                        <button
                            type="button"
                            onClick={() => onRevealInFinder(localPath)}
                            title="Reveal in Finder"
                            className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <FolderOpen className="w-3.5 h-3.5" />
                        </button>
                    )}
                    {onDelete && (
                        <button
                            type="button"
                            onClick={onDelete}
                            title="Delete"
                            className="p-1.5 rounded-md hover:bg-destructive/15 text-muted-foreground hover:text-destructive transition-colors"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
