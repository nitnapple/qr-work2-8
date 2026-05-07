'use client'
import { useState, useCallback, useRef, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Download, Copy, Share2, RefreshCw, ChevronDown, ChevronUp,
  AlertTriangle, CheckCircle, Zap, Lock, Upload, RotateCcw,
  Palette, Image as ImageIcon, Frame, FileText, X, Circle, Square,
  Save, ExternalLink,
} from 'lucide-react'
import type { QRType, QRStyleConfig, DotStyle, CornerSquareStyle, CornerDotStyle, ClipShape } from '@/types'
import { STYLE_PRESETS, FG_COLORS, BG_COLORS, DOT_STYLES, CTA_PRESETS } from '@/lib/constants'
import { buildQRContent, checkScanSafety, DEFAULT_STYLE } from '@/lib/qr-utils'
import QRTypeSelector from './QRTypeSelector'
import QRFieldInputs from './QRFieldInputs'
import QRPreview from './QRPreview'
import { createBrowserClient } from '@/lib/supabase'

type Tab = 'content' | 'style' | 'export'

const CORNER_SQUARE_STYLES: { value: CornerSquareStyle; label: string }[] = [
  { value: 'square',        label: 'Square' },
  { value: 'extra-rounded', label: 'Rounded' },
  { value: 'dot',           label: 'Dot' },
]
const CORNER_DOT_STYLES: { value: CornerDotStyle; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dot',    label: 'Dot' },
]

const FRAME_STYLES = [
  { value: 'badge',          label: 'Badge',   desc: 'Solid bar below' },
  { value: 'rounded-border', label: 'Border',  desc: 'Rounded frame' },
  { value: 'minimal',        label: 'Minimal', desc: 'Clean underline' },
  { value: 'bubble',         label: 'Bubble',  desc: 'Pill shape' },
] as const

// ── composited canvas for download (with frame + circular clip) ──────────────
async function buildExportCanvas(
  qrCanvas: HTMLCanvasElement,
  style: QRStyleConfig,
  exportSize: number
): Promise<HTMLCanvasElement> {
  const FRAME_H = style.frame.enabled ? Math.round(exportSize * 0.14) : 0
  const BORDER  = style.frame.enabled && style.frameStyle === 'rounded-border' ? 6 : 0

  const out = document.createElement('canvas')
  out.width  = exportSize + BORDER * 2
  out.height = exportSize + FRAME_H + BORDER * 2
  const ctx = out.getContext('2d')!

  // background fill
  ctx.fillStyle = style.bgColor
  ctx.fillRect(0, 0, out.width, out.height)

  if (style.frame.enabled && style.frameStyle === 'rounded-border') {
    ctx.strokeStyle = style.frame.frameColor
    ctx.lineWidth = BORDER
    const r = BORDER * 3
    ctx.beginPath()
    ctx.roundRect(BORDER / 2, BORDER / 2, out.width - BORDER, out.height - BORDER, r)
    ctx.stroke()
  }

  // draw QR — for circle mode we inscribe the QR inside the circle (0.82 inset)
  // so ALL three finder-pattern corners remain fully visible and always scannable.
  const CIRCLE_INSET = 0.82
  if (style.clipShape === 'circle') {
    // 1. Paint circular background
    ctx.save()
    ctx.beginPath()
    ctx.arc(BORDER + exportSize / 2, BORDER + exportSize / 2, exportSize / 2, 0, Math.PI * 2)
    ctx.fillStyle = style.bgColor
    ctx.fill()
    ctx.restore()
    // 2. Draw the QR canvas inscribed — it was rendered at innerSize in the preview
    //    so qrCanvas.width already equals Math.round(exportSize * CIRCLE_INSET).
    //    Place it centred inside the circle area.
    const innerSize = qrCanvas.width  // already the inscribed size
    const innerOffset = Math.round((exportSize - innerSize) / 2)
    ctx.drawImage(qrCanvas, BORDER + innerOffset, BORDER + innerOffset, innerSize, innerSize)
  } else {
    ctx.drawImage(qrCanvas, BORDER, BORDER, exportSize, exportSize)
  }

  // frame text band
  if (style.frame.enabled && FRAME_H > 0) {
    const bandY = exportSize + BORDER
    const fs = Math.round(FRAME_H * 0.42)
    const text = style.frame.text || 'Scan Me'

    if (style.frameStyle === 'badge' || style.frameStyle === 'rounded-border') {
      ctx.fillStyle = style.frame.frameColor
      if (style.frameStyle === 'badge') {
        ctx.fillRect(BORDER, bandY, exportSize, FRAME_H)
      } else {
        ctx.beginPath()
        ctx.roundRect(BORDER, bandY + 4, exportSize, FRAME_H - 4, 8)
        ctx.fill()
      }
      ctx.fillStyle = style.frame.textColor
      ctx.font = `700 ${fs}px system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, out.width / 2, bandY + FRAME_H / 2)
    } else if (style.frameStyle === 'minimal') {
      ctx.strokeStyle = style.frame.frameColor
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(BORDER + 16, bandY + 8)
      ctx.lineTo(out.width - BORDER - 16, bandY + 8)
      ctx.stroke()
      ctx.fillStyle = style.frame.frameColor
      ctx.font = `600 ${fs}px system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, out.width / 2, bandY + FRAME_H * 0.65)
    } else if (style.frameStyle === 'bubble') {
      const bW = Math.min(exportSize * 0.7, 220)
      const bH = FRAME_H - 12
      const bX = (out.width - bW) / 2
      ctx.fillStyle = style.frame.frameColor
      ctx.beginPath()
      ctx.roundRect(bX, bandY + 6, bW, bH, bH / 2)
      ctx.fill()
      ctx.fillStyle = style.frame.textColor
      ctx.font = `700 ${fs}px system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, out.width / 2, bandY + 6 + bH / 2)
    }
  }

  return out
}

export default function QRGenerator() {
  const searchParams = useSearchParams()
  const [activeType, setActiveType]   = useState<QRType>('URL')
  const [fields, setFields]           = useState<Record<string, string>>({ url: 'https://example.com' })
  const [style, setStyle]             = useState<QRStyleConfig>(DEFAULT_STYLE)
  const [isDynamic, setIsDynamic]     = useState(false)
  const [activeTab, setActiveTab]     = useState<Tab>('content')
  const [exportSize, setExportSize]   = useState(512)
  const [copied, setCopied]           = useState(false)
  const [downloaded, setDownloaded]   = useState(false)
  const [showFrameOptions, setShowFrameOptions] = useState(false)
  const [showGradient, setShowGradient]         = useState(false)
  const [showAdvanced, setShowAdvanced]         = useState(false)
  const [dragOver, setDragOver]                 = useState(false)
  const [saving, setSaving]           = useState(false)
  const [savedId, setSavedId]         = useState<string | null>(null)
  const [saveError, setSaveError]     = useState('')
  const [qrName, setQrName]           = useState('')

  // ── Save QR to Supabase ──────────────────────────────────────────────────
  const handleSaveDynamic = async () => {
    setSaving(true)
    setSaveError('')
    try {
      const supabase = createBrowserClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setSaveError('Please log in to save QR codes.'); setSaving(false); return }

      // All users: max 5 dynamic QR codes total
      if (isDynamic) {
        const { count } = await supabase.from('qr_codes')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id).eq('is_dynamic', true)
        if ((count || 0) >= 5) {
          setSaveError('You have reached the limit of 5 dynamic QR codes.')
          setSaving(false); return
        }
      }

      const name = qrName.trim() || `${activeType} QR Code`
      const styleConfig = {
        fgColor: style.fgColor, bgColor: style.bgColor,
        dotStyle: style.dotStyle, cornerSquareStyle: style.cornerSquareStyle,
        cornerDotStyle: style.cornerDotStyle, gradient: style.gradient,
        logoUrl: style.logo?.url || null, logoSize: style.logo?.size || 0.3,
        frame: style.frame, frameStyle: style.frameStyle, clipShape: style.clipShape,
      }
      const { data, error } = await supabase.from('qr_codes').insert({
        user_id: user.id, name, type: activeType, content,
        is_dynamic: isDynamic, color: style.fgColor,
        style_config: styleConfig, status: 'active', scans: 0,
      }).select('id').single()
      if (error) throw error
      setSavedId(data.id)
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save.')
    }
    setSaving(false)
  }

  const dynamicQRUrl = savedId
    ? `${typeof window !== 'undefined' ? window.location.origin : 'https://qr-maker.dev'}/r/${savedId}`
    : null

  const qrContainerRef = useRef<HTMLDivElement>(null)
  const qrInstanceRef  = useRef<unknown>(null)

  // Apply preset from URL param (templates page)
  useEffect(() => {
    const preset = searchParams.get('preset')
    if (preset) {
      const p = STYLE_PRESETS.find((x) => x.id === preset)
      if (p) {
        setStyle((s) => ({
          ...s,
          fgColor: p.fgColor,
          bgColor: p.bgColor,
          dotStyle: p.dotStyle,
          cornerSquareStyle: p.cornerSquareStyle,
          cornerDotStyle: p.cornerDotStyle,
          useGradient: p.useGradient ?? false,
          gradient: p.gradient ? { ...s.gradient, ...p.gradient } : s.gradient,
        }))
        setActiveTab('style')
      }
    }
  }, [searchParams])

  const content = buildQRContent(activeType, fields)
  const safety  = checkScanSafety(style, !!style.logo.url)

  const patchStyle = useCallback((patch: Partial<QRStyleConfig>) => {
    setStyle((s) => ({ ...s, ...patch }))
  }, [])

  const applyPreset = (id: string) => {
    const p = STYLE_PRESETS.find((x) => x.id === id)
    if (!p) return
    setStyle((s) => ({
      ...s,
      fgColor: p.fgColor, bgColor: p.bgColor,
      dotStyle: p.dotStyle, cornerSquareStyle: p.cornerSquareStyle,
      cornerDotStyle: p.cornerDotStyle,
      useGradient: p.useGradient ?? false,
      gradient: p.gradient ? { ...s.gradient, ...p.gradient } : s.gradient,
    }))
  }

  // ── PNG download with frame & circular compositing ───────────────────────
  const handleDownload = async () => {
    const canvas = qrContainerRef.current?.querySelector('canvas')
    if (!canvas) return
    const out = await buildExportCanvas(canvas, style, exportSize)
    const link = document.createElement('a')
    link.download = `qr-${activeType.toLowerCase()}-${Date.now()}.png`
    link.href = out.toDataURL('image/png', 1.0)
    link.click()
    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 2500)
  }

  // ── SVG download via qr-code-styling instance ────────────────────────────
  const handleDownloadSVG = async () => {
    const instance = qrInstanceRef.current as { download: (opts: { name: string; extension: string }) => void } | null
    if (!instance) return
    instance.download({ name: `qr-${activeType.toLowerCase()}-${Date.now()}`, extension: 'svg' })
  }

  // ── PDF download via jsPDF ────────────────────────────────────────────────
  const handleDownloadPDF = async () => {
    const canvas = qrContainerRef.current?.querySelector('canvas')
    if (!canvas) return
    const out = await buildExportCanvas(canvas, style, exportSize)
    const { jsPDF } = await import('jspdf')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pdfW = pdf.internal.pageSize.getWidth()
    const pdfH = pdf.internal.pageSize.getHeight()
    // Center the QR on the page
    const qrMM = 80 // 80mm wide
    const xMM = (pdfW - qrMM) / 2
    const yMM = (pdfH - qrMM * (out.height / out.width)) / 2
    pdf.addImage(out.toDataURL('image/png', 1.0), 'PNG', xMM, yMM, qrMM, qrMM * (out.height / out.width))
    pdf.save(`qr-${activeType.toLowerCase()}-${Date.now()}.pdf`)
  }

  // ── Copy image ────────────────────────────────────────────────────────────
  const handleCopy = async () => {
    const canvas = qrContainerRef.current?.querySelector('canvas')
    if (!canvas) return
    try {
      const out = await buildExportCanvas(canvas, style, 512)
      out.toBlob(async (blob) => {
        if (!blob) return
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
    } catch {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // ── Logo upload ───────────────────────────────────────────────────────────
  const handleLogoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    patchStyle({ logo: { ...style.logo, url } })
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'content', label: 'Content' },
    { id: 'style',   label: 'Style'   },
    { id: 'export',  label: 'Export'  },
  ]

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-5">

        {/* ─── LEFT: Controls ─────────────────────────────── */}
        <div className="flex-1 min-w-0 order-2 lg:order-1">

          {/* Tabs */}
          <div className="flex bg-white rounded-xl border border-gray-100 p-1 mb-4 gap-1 shadow-soft">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                  activeTab === id
                    ? 'bg-brand-600 text-white shadow-brand'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ── Tab: Content ── */}
          {activeTab === 'content' && (
            <div className="space-y-3 animate-fade-in">
              <QRTypeSelector
                active={activeType}
                onChange={(t) => { setActiveType(t); setFields({}) }}
              />

              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <QRFieldInputs type={activeType} fields={fields} onChange={setFields} />

                {/* Dynamic toggle */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl mt-4 border border-gray-100">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Zap size={14} className="text-brand-600" />
                      <span className="text-sm font-medium text-gray-800">Dynamic QR</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-brand-50 text-brand-700 rounded-full font-medium border border-brand-100">PRO</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">Track scans, device & location analytics</p>
                  </div>
                  <button
                    onClick={() => { setIsDynamic(!isDynamic); setSavedId(null); setSaveError('') }}
                    className={`relative w-10 h-6 rounded-full transition-colors duration-200 ${isDynamic ? 'bg-brand-600' : 'bg-gray-200'}`}
                    role="switch" aria-checked={isDynamic}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${isDynamic ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                {isDynamic && (
                  <div className="mt-3 space-y-3">
                    {/* Name input */}
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">QR Code name (optional)</label>
                      <input
                        type="text"
                        value={qrName}
                        onChange={e => setQrName(e.target.value)}
                        placeholder={`${activeType} QR Code`}
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all"
                      />
                    </div>

                    {/* Saved state — show redirect URL */}
                    {savedId && dynamicQRUrl ? (
                      <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl space-y-2">
                        <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                          <CheckCircle size={13} /> Dynamic QR saved! Use this URL in your QR code:
                        </div>
                        <div className="flex items-center gap-2 bg-white border border-emerald-100 rounded-lg px-3 py-2">
                          <span className="text-xs text-gray-600 flex-1 truncate font-mono">{dynamicQRUrl}</span>
                          <button
                            onClick={() => navigator.clipboard.writeText(dynamicQRUrl)}
                            className="text-brand-600 hover:text-brand-700 flex-shrink-0"
                            title="Copy URL"
                          >
                            <Copy size={13} />
                          </button>
                        </div>
                        <p className="text-[11px] text-emerald-600">
                          ✓ Now download your QR — it points to this tracking URL.
                        </p>
                        <div className="flex gap-2 pt-1">
                          <a href="/dashboard/qr-codes" className="flex-1 text-center text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 py-2 rounded-lg transition-colors">
                            View in dashboard
                          </a>
                          <a href={`/dashboard/analytics`} className="flex-1 text-center text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 py-2 rounded-lg transition-colors flex items-center justify-center gap-1">
                            <ExternalLink size={11} /> Analytics
                          </a>
                        </div>
                      </div>
                    ) : (
                      <>
                        {saveError && (
                          <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600">
                            <AlertTriangle size={12} /> {saveError}
                          </div>
                        )}
                        <button
                          onClick={handleSaveDynamic}
                          disabled={saving}
                          className="w-full btn-primary justify-center py-2.5 gap-2 disabled:opacity-60 text-sm"
                        >
                          {saving ? (
                            <><RefreshCw size={14} className="animate-spin" /> Saving…</>
                          ) : (
                            <><Save size={14} /> Save &amp; get tracking URL</>
                          )}
                        </button>
                        <p className="text-[11px] text-gray-400 text-center">
                          Saves to your dashboard. Tracks device, browser &amp; location on every scan.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              <button onClick={() => setActiveTab('style')} className="w-full btn-secondary justify-center gap-2 py-3">
                <Palette size={15} /> Customize style →
              </button>
            </div>
          )}

          {/* ── Tab: Style ── */}
          {activeTab === 'style' && (
            <div className="space-y-3 animate-fade-in">

              {/* Presets */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <p className="label-base mb-3">Style presets</p>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                  {STYLE_PRESETS.map((p) => (
                    <button key={p.id} onClick={() => applyPreset(p.id)} title={p.name}
                      className="flex-shrink-0 flex flex-col items-center gap-1.5 focus:outline-none group"
                    >
                      <div className="w-14 h-14 rounded-xl border-2 border-gray-200 transition-all group-hover:scale-105 group-hover:border-brand-300 flex items-center justify-center text-xl"
                        style={{ background: p.bgColor }}
                      >
                        <span style={{ color: p.fgColor }}>{p.emoji}</span>
                      </div>
                      <span className="text-[10px] text-gray-500 font-medium">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Shape */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <p className="label-base mb-3">QR shape</p>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { value: 'square', label: 'Square', Icon: Square },
                    { value: 'circle', label: 'Circular', Icon: Circle },
                  ] as const).map(({ value, label, Icon }) => (
                    <button key={value}
                      onClick={() => patchStyle({ clipShape: value as ClipShape })}
                      className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all ${
                        style.clipShape === value
                          ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300'
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Palette size={14} className="text-gray-500" />
                  <p className="label-base mb-0">Colors</p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-2 font-medium">Foreground</p>
                    <div className="flex gap-1.5 flex-wrap mb-2">
                      {FG_COLORS.map((c) => (
                        <button key={c.value} title={c.label} onClick={() => patchStyle({ fgColor: c.value })}
                          className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110 ${style.fgColor === c.value ? 'border-brand-500 scale-110' : 'border-transparent'}`}
                          style={{ background: c.value }}
                        />
                      ))}
                    </div>
                    <input type="color" value={style.fgColor}
                      onChange={(e) => patchStyle({ fgColor: e.target.value })}
                      className="w-full h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-2 font-medium">Background</p>
                    <div className="flex gap-1.5 flex-wrap mb-2">
                      {BG_COLORS.map((c) => (
                        <button key={c.value} title={c.label} onClick={() => patchStyle({ bgColor: c.value })}
                          className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110 ${style.bgColor === c.value ? 'border-brand-500 scale-110' : 'border-gray-200'}`}
                          style={{ background: c.value }}
                        />
                      ))}
                    </div>
                    <input type="color" value={style.bgColor}
                      onChange={(e) => patchStyle({ bgColor: e.target.value })}
                      className="w-full h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5"
                    />
                  </div>
                </div>

                {/* Gradient */}
                <button onClick={() => setShowGradient(!showGradient)}
                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-brand-600 transition-colors font-medium"
                >
                  {showGradient ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  Gradient colors
                </button>
                {showGradient && (
                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700">Enable gradient</span>
                      <button
                        onClick={() => patchStyle({ useGradient: !style.useGradient })}
                        className={`relative w-9 h-5 rounded-full transition-colors ${style.useGradient ? 'bg-brand-600' : 'bg-gray-200'}`}
                        role="switch" aria-checked={style.useGradient}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${style.useGradient ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>
                    {style.useGradient && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] text-gray-400 uppercase tracking-wide font-medium">Color 1</label>
                          <input type="color" value={style.gradient.colorStops[0]?.color || '#4F46E5'}
                            onChange={(e) => patchStyle({ gradient: { ...style.gradient, colorStops: [{ offset: 0, color: e.target.value }, style.gradient.colorStops[1] || { offset: 1, color: '#0EA5E9' }] } })}
                            className="w-full h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5 mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-400 uppercase tracking-wide font-medium">Color 2</label>
                          <input type="color" value={style.gradient.colorStops[1]?.color || '#0EA5E9'}
                            onChange={(e) => patchStyle({ gradient: { ...style.gradient, colorStops: [style.gradient.colorStops[0] || { offset: 0, color: '#4F46E5' }, { offset: 1, color: e.target.value }] } })}
                            className="w-full h-9 rounded-lg border border-gray-200 cursor-pointer p-0.5 mt-1"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="text-[10px] text-gray-400 uppercase tracking-wide font-medium block mb-1">Rotation: {style.gradient.rotation}°</label>
                          <input type="range" min={0} max={360} step={15} value={style.gradient.rotation}
                            onChange={(e) => patchStyle({ gradient: { ...style.gradient, rotation: Number(e.target.value) } })}
                            className="w-full accent-brand-600"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dot style */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <p className="label-base mb-3">Dot style</p>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {DOT_STYLES.map(({ value, label }) => (
                    <button key={value} onClick={() => patchStyle({ dotStyle: value as DotStyle })}
                      className={`py-2.5 rounded-xl border text-xs font-medium transition-all ${
                        style.dotStyle === value ? 'bg-brand-600 border-brand-600 text-white shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300'
                      }`}
                    >{label}</button>
                  ))}
                </div>
                <p className="label-base mb-2">Corner style</p>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {CORNER_SQUARE_STYLES.map(({ value, label }) => (
                    <button key={value} onClick={() => patchStyle({ cornerSquareStyle: value })}
                      className={`py-2 rounded-xl border text-xs font-medium transition-all ${
                        style.cornerSquareStyle === value ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300'
                      }`}
                    >{label}</button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {CORNER_DOT_STYLES.map(({ value, label }) => (
                    <button key={value} onClick={() => patchStyle({ cornerDotStyle: value })}
                      className={`py-2 rounded-xl border text-xs font-medium transition-all ${
                        style.cornerDotStyle === value ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300'
                      }`}
                    >{label}</button>
                  ))}
                </div>
              </div>

              {/* Logo — professional UI */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={14} className="text-gray-500" />
                    <p className="label-base mb-0">Logo</p>
                  </div>
                  {style.logo.url && (
                    <button onClick={() => patchStyle({ logo: { ...style.logo, url: null } })}
                      className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors font-medium"
                    >
                      <X size={12} /> Remove
                    </button>
                  )}
                </div>

                {style.logo.url ? (
                  <div className="space-y-4">
                    {/* Logo preview */}
                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className={`w-16 h-16 flex items-center justify-center border-2 border-gray-200 overflow-hidden flex-shrink-0 ${style.logoShape === 'circle' ? 'rounded-full' : 'rounded-xl'}`}
                        style={{ background: style.bgColor }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={style.logo.url} alt="Logo" className="w-12 h-12 object-contain" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800">Logo uploaded</p>
                        <p className="text-xs text-gray-400 mt-0.5">PNG, SVG, or JPG with transparent background recommended</p>
                        <div className="flex items-center gap-1 mt-2">
                          <span className="text-[11px] px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full border border-amber-100 font-medium">
                            Use H error correction for best results
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Logo shape */}
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-2">Logo shape</p>
                      <div className="grid grid-cols-2 gap-2">
                        {([
                          { value: 'square', label: '⬜ Square' },
                          { value: 'circle', label: '⚪ Circle'  },
                        ] as const).map(({ value, label }) => (
                          <button key={value} onClick={() => patchStyle({ logoShape: value })}
                            className={`py-2 rounded-xl border text-xs font-medium transition-all ${
                              style.logoShape === value ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300'
                            }`}
                          >{label}</button>
                        ))}
                      </div>
                    </div>

                    {/* Size slider */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs text-gray-600 font-medium">Size</label>
                        <span className="text-xs font-semibold text-brand-600">{Math.round(style.logo.size * 100)}%</span>
                      </div>
                      <input type="range" min={15} max={45} step={1}
                        value={Math.round(style.logo.size * 100)}
                        onChange={(e) => patchStyle({ logo: { ...style.logo, size: Number(e.target.value) / 100 } })}
                        className="w-full accent-brand-600"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                        <span>Subtle</span><span className="text-green-600 font-medium">Sweet spot: 25–35%</span><span>Large</span>
                      </div>
                    </div>

                    {/* Margin slider */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs text-gray-600 font-medium">Padding</label>
                        <span className="text-xs font-semibold text-brand-600">{style.logo.margin}px</span>
                      </div>
                      <input type="range" min={0} max={20} step={1}
                        value={style.logo.margin}
                        onChange={(e) => patchStyle({ logo: { ...style.logo, margin: Number(e.target.value) } })}
                        className="w-full accent-brand-600"
                      />
                    </div>

                    {/* Hide dots toggle */}
                    <div className="flex items-center justify-between py-2">
                      <div>
                        <span className="text-xs font-medium text-gray-700">Clear dots behind logo</span>
                        <p className="text-[11px] text-gray-400">Improves readability</p>
                      </div>
                      <button
                        onClick={() => patchStyle({ logo: { ...style.logo, hideBackgroundDots: !style.logo.hideBackgroundDots } })}
                        className={`relative w-9 h-5 rounded-full transition-colors ${style.logo.hideBackgroundDots ? 'bg-brand-600' : 'bg-gray-200'}`}
                        role="switch" aria-checked={style.logo.hideBackgroundDots}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${style.logo.hideBackgroundDots ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleLogoUpload(f) }}
                    className={`block cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all ${dragOver ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-brand-300 hover:bg-brand-50/30'}`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                      <Upload size={22} className="text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-700">Drop your logo here</p>
                    <p className="text-xs text-gray-400 mt-1">or click to browse</p>
                    <p className="text-[11px] text-gray-300 mt-2">PNG · SVG · JPG — transparent BG recommended</p>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleLogoUpload(f) }} />
                  </label>
                )}
              </div>

              {/* Frame & CTA */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Frame size={14} className="text-gray-500" />
                    <p className="label-base mb-0">Frame &amp; call-to-action</p>
                  </div>
                  <button
                    onClick={() => patchStyle({ frame: { ...style.frame, enabled: !style.frame.enabled } })}
                    className={`relative w-10 h-6 rounded-full transition-colors duration-200 ${style.frame.enabled ? 'bg-brand-600' : 'bg-gray-200'}`}
                    role="switch" aria-checked={style.frame.enabled}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${style.frame.enabled ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                {style.frame.enabled && (
                  <div className="space-y-4 animate-fade-in">
                    {/* Frame style picker */}
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-2">Frame style</p>
                      <div className="grid grid-cols-2 gap-2">
                        {FRAME_STYLES.map(({ value, label, desc }) => (
                          <button key={value}
                            onClick={() => patchStyle({ frameStyle: value })}
                            className={`flex flex-col items-start px-3 py-2.5 rounded-xl border text-left transition-all ${
                              style.frameStyle === value ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300'
                            }`}
                          >
                            <span className="text-xs font-semibold">{label}</span>
                            <span className={`text-[10px] ${style.frameStyle === value ? 'text-brand-100' : 'text-gray-400'}`}>{desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* CTA text */}
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block">Text</label>
                      <input
                        type="text"
                        value={style.frame.text}
                        onChange={(e) => patchStyle({ frame: { ...style.frame, text: e.target.value } })}
                        placeholder="Scan Me"
                        className="input-base mb-2"
                        maxLength={30}
                      />
                      <div className="flex gap-1.5 flex-wrap">
                        {CTA_PRESETS.slice(0, 8).map((t) => (
                          <button key={t}
                            onClick={() => patchStyle({ frame: { ...style.frame, text: t } })}
                            className={`px-2.5 py-1 text-xs border rounded-full transition-all ${
                              style.frame.text === t ? 'bg-brand-600 border-brand-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-brand-300 hover:text-brand-600'
                            }`}
                          >{t}</button>
                        ))}
                      </div>
                    </div>

                    {/* Colors */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-gray-600 mb-1.5 block">Frame color</label>
                        <input type="color" value={style.frame.frameColor}
                          onChange={(e) => patchStyle({ frame: { ...style.frame, frameColor: e.target.value } })}
                          className="w-full h-10 rounded-xl border border-gray-200 cursor-pointer p-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 mb-1.5 block">Text color</label>
                        <input type="color" value={style.frame.textColor}
                          onChange={(e) => patchStyle({ frame: { ...style.frame, textColor: e.target.value } })}
                          className="w-full h-10 rounded-xl border border-gray-200 cursor-pointer p-0.5"
                        />
                      </div>
                    </div>

                    {/* Font size */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-gray-600">Font size</label>
                        <span className="text-xs font-semibold text-brand-600">{style.frame.fontSize}px</span>
                      </div>
                      <input type="range" min={10} max={22} step={1}
                        value={style.frame.fontSize}
                        onChange={(e) => patchStyle({ frame: { ...style.frame, fontSize: Number(e.target.value) } })}
                        className="w-full accent-brand-600"
                      />
                    </div>
                  </div>
                )}

                {!style.frame.enabled && (
                  <p className="text-xs text-gray-400 text-center py-2">
                    Enable the frame to add a call-to-action below your QR code
                  </p>
                )}
              </div>

              {/* Advanced */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
                <button onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors w-full"
                >
                  {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  Advanced options
                </button>
                {showAdvanced && (
                  <div className="mt-4 space-y-4 animate-fade-in">
                    <div>
                      <p className="label-base">Error correction</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {(['L', 'M', 'Q', 'H'] as const).map((l) => (
                          <button key={l} onClick={() => patchStyle({ errorLevel: l })}
                            className={`py-2 text-xs font-medium rounded-lg border transition-all ${
                              style.errorLevel === l ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300'
                            }`}
                          >{l}</button>
                        ))}
                      </div>
                      <p className="text-xs text-gray-400 mt-1.5">Use <strong>H</strong> (30%) when adding a logo</p>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-gray-500 font-medium">Quiet zone: {style.margin}</label>
                      </div>
                      <input type="range" min={0} max={8} step={1}
                        value={style.margin}
                        onChange={(e) => patchStyle({ margin: Number(e.target.value) })}
                        className="w-full accent-brand-600"
                      />
                    </div>
                    <button onClick={() => setStyle(DEFAULT_STYLE)}
                      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <RotateCcw size={12} /> Reset all styles to default
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Tab: Export ── */}
          {activeTab === 'export' && (
            <div className="space-y-3 animate-fade-in">

              {/* ── Save to Dashboard ── */}
              <div className="bg-white rounded-2xl border border-brand-100 shadow-soft p-4 space-y-3">
                <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Save size={15} className="text-brand-600" /> Save to dashboard
                </p>
                <input
                  type="text"
                  value={qrName}
                  onChange={e => setQrName(e.target.value)}
                  placeholder={`${activeType} QR Code`}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all"
                />
                {saveError && (
                  <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600">
                    <AlertTriangle size={12} /> {saveError}
                  </div>
                )}
                {savedId ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                      <CheckCircle size={13} /> Saved to your dashboard!
                    </div>
                    <div className="flex gap-2">
                      <a href="/dashboard/qr-codes" className="flex-1 text-center text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 py-2 rounded-lg transition-colors">
                        View in dashboard
                      </a>
                      <button
                        onClick={() => { setSavedId(null); setQrName('') }}
                        className="flex-1 text-center text-xs font-semibold text-gray-500 bg-gray-50 hover:bg-gray-100 py-2 rounded-lg transition-colors"
                      >
                        Save another
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleSaveDynamic}
                    disabled={saving}
                    className="w-full btn-primary justify-center py-2.5 gap-2 disabled:opacity-60 text-sm"
                  >
                    {saving ? (
                      <><RefreshCw size={14} className="animate-spin" /> Saving…</>
                    ) : (
                      <><Save size={14} /> Save to dashboard</>
                    )}
                  </button>
                )}
              </div>

              {/* Download formats */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4 space-y-4">
                <p className="text-sm font-semibold text-gray-700">Download format</p>
                <div className="grid grid-cols-1 gap-2">
                  <button onClick={handleDownload}
                    className="btn-primary justify-center py-3.5 gap-2.5 text-sm"
                  >
                    <Download size={16} />
                    <div className="text-left">
                      <div className="font-semibold">PNG — Raster image</div>
                      <div className="text-xs opacity-75">Best for web, email, and social media</div>
                    </div>
                  </button>

                  <button onClick={handleDownloadSVG}
                    className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl border border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50/30 transition-all text-sm font-medium text-gray-700"
                  >
                    <Download size={16} className="text-gray-500" />
                    <div className="text-left">
                      <div className="font-semibold">SVG — Vector</div>
                      <div className="text-xs text-gray-400">Scales to any size, perfect for print</div>
                    </div>
                  </button>

                  <button onClick={handleDownloadPDF}
                    className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl border border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50/30 transition-all text-sm font-medium text-gray-700"
                  >
                    <FileText size={16} className="text-gray-500" />
                    <div className="text-left">
                      <div className="font-semibold">PDF — Print-ready</div>
                      <div className="text-xs text-gray-400">A4 centered, ready to send to printer</div>
                    </div>
                  </button>

                  <button onClick={handleCopy}
                    className="flex items-center gap-2.5 px-4 py-3.5 rounded-xl border border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50/30 transition-all text-sm font-medium text-gray-700"
                  >
                    <Copy size={16} className="text-gray-500" />
                    <div className="text-left">
                      <div className="font-semibold">{copied ? '✓ Copied to clipboard!' : 'Copy to clipboard'}</div>
                      <div className="text-xs text-gray-400">Paste directly into Figma, Canva, Docs</div>
                    </div>
                  </button>
                </div>

                {downloaded && (
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl border border-emerald-200 animate-fade-in">
                    <CheckCircle size={14} /> Downloaded successfully!
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-medium text-gray-600">PNG / PDF resolution</p>
                    <span className="text-xs text-gray-500 font-semibold bg-gray-100 px-2 py-0.5 rounded-full">{exportSize} × {exportSize}px</span>
                  </div>
                  <input type="range" min={256} max={2048} step={256}
                    value={exportSize}
                    onChange={(e) => setExportSize(Number(e.target.value))}
                    className="w-full accent-brand-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>256 (web)</span><span>1024 (standard)</span><span>2048 (print)</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ─── RIGHT: Preview ───────────────────────────── */}
        <div className="lg:w-[300px] lg:flex-shrink-0 order-1 lg:order-2">
          <div className="sticky top-6 space-y-3">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 flex flex-col items-center gap-4">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider self-start">Live Preview</p>

              {style.frame.enabled ? (
                /* ── Frame preview wrapper ── */
                (() => {
                  const isRounded = style.frameStyle === 'rounded-border'
                  const isBubble  = style.frameStyle === 'bubble'
                  const isMinimal = style.frameStyle === 'minimal'
                  return (
                    <div
                      className="w-full flex flex-col items-center"
                      style={{
                        border: isRounded ? `3px solid ${style.frame.frameColor}` : 'none',
                        borderRadius: isRounded ? 18 : 0,
                        background: style.bgColor,
                        padding: isRounded ? 8 : 0,
                      }}
                    >
                      <div ref={qrContainerRef} style={{ display: 'inline-block' }}>
                        <QRPreview data={content} style={style} size={220} instanceRef={qrInstanceRef} />
                      </div>
                      {/* CTA band */}
                      {isBubble ? (
                        <div className="my-2">
                          <div className="px-5 py-1.5 rounded-full text-sm font-bold"
                            style={{ background: style.frame.frameColor, color: style.frame.textColor, fontSize: style.frame.fontSize }}
                          >{style.frame.text || 'Scan Me'}</div>
                        </div>
                      ) : isMinimal ? (
                        <div className="w-full px-4 py-2 text-center" style={{ borderTop: `2px solid ${style.frame.frameColor}` }}>
                          <span className="text-sm font-semibold" style={{ color: style.frame.frameColor, fontSize: style.frame.fontSize }}>
                            {style.frame.text || 'Scan Me'}
                          </span>
                        </div>
                      ) : (
                        <div className="w-full py-2.5 text-center font-bold tracking-wide rounded-b-xl"
                          style={{
                            background: style.frame.frameColor,
                            color: style.frame.textColor,
                            fontSize: style.frame.fontSize,
                            borderRadius: isRounded ? '0 0 12px 12px' : 0,
                          }}
                        >{style.frame.text || 'Scan Me'}</div>
                      )}
                    </div>
                  )
                })()
              ) : (
                <div ref={qrContainerRef} style={{ display: 'inline-block' }}>
                  <QRPreview data={content} style={style} size={248} instanceRef={qrInstanceRef} />
                </div>
              )}

              {/* Scan safety */}
              <div className={`w-full flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl border ${
                safety.issues.some((i) => i.level === 'error')
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : safety.issues.some((i) => i.level === 'warning')
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {safety.issues.some((i) => i.level === 'error') || safety.issues.some((i) => i.level === 'warning')
                  ? <AlertTriangle size={13} />
                  : <CheckCircle size={13} />
                }
                <span>{safety.issues.length === 0 ? 'Scannable and ready' : safety.issues[0].message}</span>
              </div>
            </div>

            <button onClick={handleDownload} className="w-full btn-primary justify-center gap-2 py-3.5 text-base">
              <Download size={17} /> Download QR code
            </button>

            {/* ── Save to Dashboard ── always visible ── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4 space-y-3">
              <p className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                <Save size={13} className="text-brand-600" /> Save to dashboard
              </p>
              <input
                type="text"
                value={qrName}
                onChange={e => setQrName(e.target.value)}
                placeholder={`${activeType} QR Code`}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all"
              />
              {saveError && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertTriangle size={11} /> {saveError}
                </p>
              )}
              {savedId ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                    <CheckCircle size={13} /> Saved to your dashboard!
                  </div>
                  <div className="flex gap-2">
                    <a href="/dashboard/qr-codes"
                      className="flex-1 text-center text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 py-2 rounded-lg transition-colors">
                      View dashboard
                    </a>
                    <button
                      onClick={() => { setSavedId(null); setQrName('') }}
                      className="flex-1 text-center text-xs font-semibold text-gray-500 bg-gray-50 hover:bg-gray-100 py-2 rounded-lg transition-colors">
                      Save another
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleSaveDynamic}
                  disabled={saving}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 border border-brand-100 rounded-xl transition-all disabled:opacity-50"
                >
                  {saving
                    ? <><RefreshCw size={13} className="animate-spin" /> Saving…</>
                    : <><Save size={13} /> Save to my account</>
                  }
                </button>
              )}
            </div>

            {/* Analytics teaser */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-700">Scan Analytics</p>
                <span className="text-[10px] px-1.5 py-0.5 bg-brand-50 text-brand-700 rounded-full font-medium border border-brand-100">PRO</span>
              </div>
              <div className="space-y-2 blur-sm pointer-events-none select-none" aria-hidden="true">
                {[['Total scans','1,284'],['Unique','961'],['Top state','California']].map(([l,v]) => (
                  <div key={l} className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{l}</span>
                    <span className="text-xs font-semibold text-gray-700">{v}</span>
                  </div>
                ))}
                <div className="flex gap-1 mt-2">
                  {[40,55,35,70,60,85,65].map((h,i) => (
                    <div key={i} className="flex-1 rounded-sm bg-brand-200" style={{ height: h * 0.4 }} />
                  ))}
                </div>
              </div>
              <a href="/pricing" className="block mt-3 text-center text-xs text-brand-600 font-medium hover:text-brand-700 underline">
                Unlock analytics →
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
