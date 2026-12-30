import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Square, Pencil, EyeOff, Undo2, Trash2, Check, X } from 'lucide-react'

type Tool = 'arrow' | 'rect' | 'pen' | 'redact'

interface Point {
    x: number
    y: number
}

interface Annotation {
    tool: Tool
    color: string
    points: Point[]
}

export interface AnnotationEditorProps {
    imageSrc: string
    onSave: (dataUrl: string) => void
    onCancel: () => void
}

const COLORS = ['#f97316', '#ef4444', '#22c55e', '#3b82f6', '#ffffff']

export function AnnotationEditor({ imageSrc, onSave, onCancel }: AnnotationEditorProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const imgRef = useRef<HTMLImageElement | null>(null)
    const [tool, setTool] = useState<Tool>('arrow')
    const [color, setColor] = useState(COLORS[0])
    const [annotations, setAnnotations] = useState<Annotation[]>([])
    const [current, setCurrent] = useState<Annotation | null>(null)

    useEffect(() => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
            imgRef.current = img
            const canvas = canvasRef.current
            if (canvas) {
                canvas.width = img.naturalWidth
                canvas.height = img.naturalHeight
                redraw(canvas, img, annotations, null)
            }
        }
        img.src = imageSrc
    }, [imageSrc])

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onCancel()
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault()
                setAnnotations(prev => prev.slice(0, -1))
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onCancel])

    useEffect(() => {
        if (canvasRef.current && imgRef.current) {
            redraw(canvasRef.current, imgRef.current, annotations, current)
        }
    }, [annotations, current])

    const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
        const canvas = canvasRef.current!
        const rect = canvas.getBoundingClientRect()
        return {
            x: ((e.clientX - rect.left) / rect.width) * canvas.width,
            y: ((e.clientY - rect.top) / rect.height) * canvas.height,
        }
    }

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setCurrent({ tool, color, points: [getPoint(e)] })
    }

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (!current) return
        const pt = getPoint(e)
        setCurrent(prev => {
            if (!prev) return null
            if (prev.tool === 'pen') return { ...prev, points: [...prev.points, pt] }
            return { ...prev, points: [prev.points[0], pt] }
        })
    }

    const handlePointerUp = () => {
        if (!current) return
        if (current.points.length >= 2) {
            setAnnotations(prev => [...prev, current])
        }
        setCurrent(null)
    }

    const handleSave = () => {
        const canvas = canvasRef.current
        if (!canvas) return
        onSave(canvas.toDataURL('image/png'))
    }

    return (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/85 backdrop-blur-sm">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-card/90">
                <div className="flex items-center gap-1.5">
                    {([
                        ['arrow', ArrowUpRight, 'Arrow'],
                        ['rect', Square, 'Rectangle'],
                        ['pen', Pencil, 'Pen'],
                        ['redact', EyeOff, 'Redact'],
                    ] as const).map(([id, Icon, label]) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setTool(id)}
                            title={label}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                                tool === id
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/70'
                            }`}
                        >
                            <Icon className="w-3.5 h-3.5" />
                            {label}
                        </button>
                    ))}
                    <div className="mx-2 h-5 w-px bg-border/70" />
                    {COLORS.map(c => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            aria-label={`Color ${c}`}
                            className={`w-5 h-5 rounded-full border-2 transition-transform ${
                                color === c ? 'border-white scale-110' : 'border-transparent'
                            }`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => setAnnotations(prev => prev.slice(0, -1))}
                        disabled={annotations.length === 0}
                        title="Undo"
                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/70 disabled:opacity-40"
                    >
                        <Undo2 className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setAnnotations([])}
                        disabled={annotations.length === 0}
                        title="Clear"
                        className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/15 disabled:opacity-40"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                    >
                        <X className="w-3.5 h-3.5" />
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                        <Check className="w-3.5 h-3.5" />
                        Done
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto flex items-center justify-center p-6">
                <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    className="max-w-full max-h-full rounded-lg shadow-2xl cursor-crosshair touch-none"
                />
            </div>
        </div>
    )
}

function redraw(
    canvas: HTMLCanvasElement,
    img: HTMLImageElement,
    annotations: Annotation[],
    current: Annotation | null,
) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0)

    const all = current ? [...annotations, current] : annotations
    for (const a of all) {
        if (a.points.length < 2) continue
        ctx.save()
        ctx.strokeStyle = a.color
        ctx.fillStyle = a.color
        ctx.lineWidth = Math.max(3, Math.round(canvas.width / 400))
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        const start = a.points[0]
        const end = a.points[a.points.length - 1]

        if (a.tool === 'rect') {
            ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y)
        } else if (a.tool === 'redact') {
            ctx.fillStyle = '#000000'
            ctx.fillRect(start.x, start.y, end.x - start.x, end.y - start.y)
        } else if (a.tool === 'pen') {
            ctx.beginPath()
            ctx.moveTo(start.x, start.y)
            for (let i = 1; i < a.points.length; i++) {
                ctx.lineTo(a.points[i].x, a.points[i].y)
            }
            ctx.stroke()
        } else if (a.tool === 'arrow') {
            const angle = Math.atan2(end.y - start.y, end.x - start.x)
            const headLen = Math.max(14, ctx.lineWidth * 4)
            ctx.beginPath()
            ctx.moveTo(start.x, start.y)
            ctx.lineTo(end.x, end.y)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(end.x, end.y)
            ctx.lineTo(end.x - headLen * Math.cos(angle - Math.PI / 6), end.y - headLen * Math.sin(angle - Math.PI / 6))
            ctx.lineTo(end.x - headLen * Math.cos(angle + Math.PI / 6), end.y - headLen * Math.sin(angle + Math.PI / 6))
            ctx.closePath()
            ctx.fill()
        }
        ctx.restore()
    }
}
