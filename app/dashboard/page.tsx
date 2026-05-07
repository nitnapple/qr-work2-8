'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { createBrowserClient } from '@/lib/supabase'
import {
  QrCode, BarChart3, TrendingUp, Plus, ArrowRight,
  Zap, Clock, Download, Copy, CheckCircle,
  MapPin, Smartphone, Globe, ExternalLink,
  RefreshCw, Star, MoreVertical, Pencil
} from 'lucide-react'

interface QRRecord {
  id: string; name: string; type: string; content: string
  is_dynamic: boolean; scans: number; created_at: string
  status: string; color: string; last_scanned_at?: string
}
interface ScanRecord {
  id: string; qr_code_id: string; scanned_at: string
  device: string; browser: string; os: string
  country: string; city: string; state: string
}

// ── SVG Line/Area Chart ──────────────────────────────────────────────────────
function AreaChart({ data, color = '#4f46e5' }: { data: { label: string; value: number }[]; color?: string }) {
  if (!data.length) return null
  const W = 600; const H = 120; const PAD = 10
  const max = Math.max(...data.map(d => d.value), 1)
  const pts = data.map((d, i) => ({
    x: PAD + (i / (data.length - 1)) * (W - PAD * 2),
    y: H - PAD - ((d.value / max) * (H - PAD * 2)),
  }))
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
  const areaPath = `${linePath} L${pts[pts.length - 1].x},${H - PAD} L${pts[0].x},${H - PAD} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#areaGrad)" />
      <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill={color} className="opacity-0 hover:opacity-100 transition-opacity" />
      ))}
    </svg>
  )
}

// ── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ data, colors }: { data: { name: string; value: number }[]; colors: string[] }) {
  const total = data.reduce((a, b) => a + b.value, 0) || 1
  let offset = 0
  const R = 32; const CX = 40; const CY = 40; const stroke = 12
  const circ = 2 * Math.PI * R
  const slices = data.map((d, i) => {
    const pct = d.value / total
    const dash = pct * circ
    const s = { offset, dash, color: colors[i % colors.length], name: d.name, value: d.value, pct: Math.round(pct * 100) }
    offset += dash
    return s
  })
  return (
    <div className="flex items-center gap-4">
      <svg width="80" height="80" className="flex-shrink-0">
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
        {slices.map((s, i) => (
          <circle key={i} cx={CX} cy={CY} r={R} fill="none"
            stroke={s.color} strokeWidth={stroke}
            strokeDasharray={`${s.dash} ${circ - s.dash}`}
            strokeDashoffset={-s.offset + circ / 4}
            strokeLinecap="butt"
          />
        ))}
      </svg>
      <div className="space-y-1.5 flex-1 min-w-0">
        {slices.slice(0, 4).map(s => (
          <div key={s.name} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
            <span className="text-xs text-gray-600 flex-1 truncate">{s.name}</span>
            <span className="text-xs font-semibold text-gray-800 flex-shrink-0">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Heatmap ──────────────────────────────────────────────────────────────────
function HeatmapChart({ scans }: { scans: ScanRecord[] }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const hours = [0, 4, 8, 12, 16, 20]
  const grid = days.map((_, di) =>
    Array.from({ length: 24 }, (_, h) =>
      scans.filter(s => {
        const d = new Date(s.scanned_at)
        return d.getDay() === (di + 1) % 7 && d.getHours() === h
      }).length
    )
  )
  const max = Math.max(...grid.flat(), 1)
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[320px]">
        <div className="flex gap-1 mb-1">
          <div className="w-8" />
          {Array.from({ length: 24 }, (_, h) => (
            <div key={h} className="flex-1 text-center text-[8px] text-gray-400">
              {hours.includes(h) ? `${h === 0 ? '12a' : h < 12 ? h + 'a' : h === 12 ? '12p' : (h - 12) + 'p'}` : ''}
            </div>
          ))}
        </div>
        {days.map((day, di) => (
          <div key={day} className="flex items-center gap-1 mb-0.5">
            <div className="w-8 text-[9px] text-gray-400 text-right pr-1">{day}</div>
            {grid[di].map((count, h) => {
              const intensity = count / max
              return (
                <div key={h} className="flex-1 aspect-square rounded-[2px] transition-all"
                  style={{ background: intensity > 0 ? `rgba(79, 70, 229, ${0.1 + intensity * 0.85})` : '#f1f5f9' }}
                  title={`${day} ${h}:00 — ${count} scans`}
                />
              )
            })}
          </div>
        ))}
        <div className="flex items-center gap-2 mt-2 justify-end">
          <span className="text-[9px] text-gray-400">Less</span>
          {[0.1, 0.3, 0.5, 0.75, 1].map(v => (
            <div key={v} className="w-3 h-3 rounded-sm" style={{ background: `rgba(79, 70, 229, ${v})` }} />
          ))}
          <span className="text-[9px] text-gray-400">More</span>
        </div>
      </div>
    </div>
  )
}

// ── Live Scan Feed ───────────────────────────────────────────────────────────
const COUNTRY_FLAGS: Record<string, string> = {
  US: '🇺🇸', IN: '🇮🇳', GB: '🇬🇧', CA: '🇨🇦', AU: '🇦🇺',
  DE: '🇩🇪', FR: '🇫🇷', JP: '🇯🇵', BR: '🇧🇷', MX: '🇲🇽',
}
function timeAgo(date: string) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function DashboardPage() {
  const supabase = createBrowserClient()
  const [user, setUser] = useState<{ name: string } | null>(null)
  const [qrCodes, setQrCodes] = useState<QRRecord[]>([])
  const [scans, setScans] = useState<ScanRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedQR, setSelectedQR] = useState<QRRecord | null>(null)
  const [copied, setCopied] = useState(false)
  const origin = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://qr-maker.dev')

  const fetchData = useCallback(async () => {
    const { data: { user: u } } = await supabase.auth.getUser()
    if (!u) return
    const name = u.user_metadata?.full_name || u.email?.split('@')[0] || 'there'
    setUser({ name: name.split(' ')[0] })

    const { data: qrs } = await supabase
      .from('qr_codes').select('*').eq('user_id', u.id)
      .order('created_at', { ascending: false })
    if (qrs) { setQrCodes(qrs); if (!selectedQR && qrs.length > 0) setSelectedQR(qrs[0]) }

    if (qrs && qrs.length > 0) {
      const ids = qrs.map(q => q.id)
      const since = new Date(); since.setDate(since.getDate() - 30)
      const { data: sc } = await supabase
        .from('qr_scans').select('*').in('qr_code_id', ids)
        .gte('scanned_at', since.toISOString())
        .order('scanned_at', { ascending: false }).limit(500)
      if (sc) setScans(sc)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchData() }, [fetchData])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchData()
    setRefreshing(false)
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  // Stats
  const totalScans = qrCodes.reduce((a, q) => a + (q.scans || 0), 0)
  const last7Scans = scans.filter(s => {
    const d = new Date(s.scanned_at); const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 7)
    return d >= cutoff
  }).length
  const last30Scans = scans.length
  const dynamicCount = qrCodes.filter(q => q.is_dynamic).length
  const avgPerQR = qrCodes.length > 0 ? (totalScans / qrCodes.length).toFixed(1) : '0'

  // Chart data — last 30 days
  const chartData = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (29 - i))
    const ds = d.toISOString().split('T')[0]
    return { label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), value: scans.filter(s => s.scanned_at?.startsWith(ds)).length }
  })

  // Device breakdown
  const deviceMap: Record<string, number> = {}
  scans.forEach(s => { const k = s.device?.includes('iPhone') || s.device?.includes('Android Phone') ? 'Mobile' : s.device?.includes('Desktop') ? 'Desktop' : s.device || 'Other'; deviceMap[k] = (deviceMap[k] || 0) + 1 })
  const devices = Object.entries(deviceMap).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }))

  // Browser breakdown
  const browserMap: Record<string, number> = {}
  scans.forEach(s => { const k = s.browser || 'Other'; browserMap[k] = (browserMap[k] || 0) + 1 })
  const browsers = Object.entries(browserMap).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }))

  // OS breakdown
  const osMap: Record<string, number> = {}
  scans.forEach(s => { const k = s.os || 'Other'; osMap[k] = (osMap[k] || 0) + 1 })
  const oses = Object.entries(osMap).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }))

  // Top locations
  const locMap: Record<string, number> = {}
  scans.forEach(s => { if (s.country) { locMap[s.country] = (locMap[s.country] || 0) + 1 } })
  const locations = Object.entries(locMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([country, count]) => ({ country, count, pct: Math.round((count / (scans.length || 1)) * 100) }))

  // Sorted QRs by scans
  const topQRs = [...qrCodes].sort((a, b) => (b.scans || 0) - (a.scans || 0)).slice(0, 5)

  const DEVICE_COLORS = ['#4f46e5', '#7c3aed', '#2563eb', '#0891b2', '#059669']
  const BROWSER_COLORS = ['#4f46e5', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6']
  const OS_COLORS = ['#1d4ed8', '#16a34a', '#dc2626', '#d97706', '#7c3aed']

  return (
    <div className="max-w-[1400px] mx-auto">

      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">
            {greeting}{user ? `, ${user.name}` : ''} 👋
          </h1>
          <p className="text-sm text-gray-400 mt-1">Here&apos;s what&apos;s happening with your dynamic QR codes.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleRefresh} disabled={refreshing}
            className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-soft transition-all disabled:opacity-50">
            <RefreshCw size={15} className={`text-gray-500 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <Link href="/qr-code-generator" className="btn-primary gap-2">
            <Plus size={15} /> Create QR Code
          </Link>
        </div>
      </div>

      {/* 5 stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        {[
          { label: 'Total QR Codes', value: loading ? '—' : qrCodes.length, sub: `${dynamicCount} dynamic`, icon: QrCode, color: 'text-brand-600 bg-brand-50' },
          { label: 'Total Scans', value: loading ? '—' : totalScans.toLocaleString(), sub: 'All time', icon: BarChart3, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Last 30 Days', value: loading ? '—' : last30Scans, sub: 'Scan events', icon: TrendingUp, color: 'text-purple-600 bg-purple-50' },
          { label: 'This Week', value: loading ? '—' : last7Scans, sub: 'Last 7 days', icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Avg per QR', value: loading ? '—' : avgPerQR, sub: 'Scans per code', icon: Star, color: 'text-rose-600 bg-rose-50' },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4 flex items-start gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-gray-400 font-medium mb-0.5 truncate">{label}</p>
              <p className="font-display text-xl font-bold text-gray-900 leading-none">{value}</p>
              <p className="text-[10px] text-gray-400 mt-1">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main grid: Chart + Top QRs + Right panel */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px_300px] gap-4 mb-4">

        {/* Scan Overview Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-gray-900">Scan Overview</h2>
              <p className="text-xs text-gray-400 mt-0.5">Last 30 days · {last30Scans} total scans</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-2 h-2 rounded-full bg-brand-500" />
              <span className="text-gray-500">Scans</span>
            </div>
          </div>

          {loading ? (
            <div className="h-28 bg-gray-50 rounded-xl animate-pulse" />
          ) : (
            <div className="h-28">
              <AreaChart data={chartData} color="#4f46e5" />
            </div>
          )}

          {/* Chart stats */}
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-50">
            {[
              { label: 'Highest Day', value: Math.max(...chartData.map(d => d.value)) },
              { label: 'Avg Daily', value: Math.round(last30Scans / 30) },
              { label: 'Total', value: last30Scans },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <p className="font-display text-lg font-bold text-gray-900">{value.toLocaleString()}</p>
                <p className="text-[10px] text-gray-400">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top QR Codes */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-gray-900 text-sm">Top QR Codes</h2>
            <Link href="/dashboard/qr-codes" className="text-xs text-brand-600 font-semibold hover:text-brand-700 flex items-center gap-1">
              View all <ArrowRight size={11} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-10 bg-gray-50 rounded-xl animate-pulse" />)}</div>
          ) : topQRs.length === 0 ? (
            <div className="text-center py-8">
              <QrCode size={28} className="text-gray-200 mx-auto mb-2" />
              <p className="text-xs text-gray-400">No QR codes yet</p>
              <Link href="/qr-code-generator" className="text-xs text-brand-600 font-semibold mt-1 inline-block">Create one →</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {topQRs.map((qr, i) => (
                <button key={qr.id} onClick={() => setSelectedQR(qr)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all text-left ${selectedQR?.id === qr.id ? 'bg-brand-50 border border-brand-100' : 'hover:bg-gray-50 border border-transparent'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${i === 0 ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-500'}`}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{qr.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {qr.is_dynamic && <span className="text-[9px] text-purple-600 font-semibold bg-purple-50 px-1.5 py-0.5 rounded-full">Dynamic</span>}
                      <span className="text-[10px] text-gray-400">{qr.type}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-bold text-gray-900">{(qr.scans || 0).toLocaleString()}</p>
                    <p className="text-[9px] text-gray-400">scans</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Live Scan Activity + QR Detail */}
        <div className="space-y-4">
          {/* Live Scan Activity */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <h2 className="font-display font-semibold text-gray-900 text-sm">Live Activity</h2>
              </div>
              <Link href="/dashboard/analytics" className="text-xs text-brand-600 font-semibold">View all</Link>
            </div>
            {scans.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-xs text-gray-400">No scans recorded yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {scans.slice(0, 8).map(s => {
                  const qr = qrCodes.find(q => q.id === s.qr_code_id)
                  return (
                    <div key={s.id} className="flex items-center gap-2.5 p-2 hover:bg-gray-50 rounded-xl transition-colors">
                      <span className="text-base flex-shrink-0">{COUNTRY_FLAGS[s.country] || '🌐'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 truncate">{s.city || s.country || 'Unknown'}</p>
                        <p className="text-[10px] text-gray-400 truncate">{s.device || '—'} · {s.browser || '—'}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-[9px] text-gray-400">{timeAgo(s.scanned_at)}</p>
                        {qr && <p className="text-[9px] text-brand-600 font-medium truncate max-w-[60px]">{qr.name}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Selected QR Detail card */}
          {selectedQR && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{selectedQR.name}</p>
                  {selectedQR.is_dynamic && (
                    <span className="text-[9px] text-purple-600 font-semibold bg-purple-50 px-1.5 py-0.5 rounded-full flex-shrink-0 flex items-center gap-0.5">
                      <Zap size={8} /> Dynamic
                    </span>
                  )}
                </div>
                <Link href={`/dashboard/qr/${selectedQR.id}`} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 flex-shrink-0">
                  <MoreVertical size={13} />
                </Link>
              </div>

              {/* Short link */}
              {selectedQR.is_dynamic && (
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-2 mb-3">
                  <span className="text-[10px] text-gray-500 font-mono flex-1 truncate">{origin}/r/{selectedQR.id}</span>
                  <button onClick={() => { navigator.clipboard.writeText(`${origin}/r/${selectedQR.id}`); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
                    className="text-brand-600 flex-shrink-0">
                    {copied ? <CheckCircle size={11} className="text-emerald-600" /> : <Copy size={11} />}
                  </button>
                  <a href={`${origin}/r/${selectedQR.id}`} target="_blank" rel="noreferrer" className="text-gray-400 flex-shrink-0">
                    <ExternalLink size={11} />
                  </a>
                </div>
              )}

              <div className="space-y-1.5 mb-3">
                {[
                  { label: 'Destination', value: selectedQR.content },
                  { label: 'Status', value: selectedQR.status },
                  { label: 'Total Scans', value: (selectedQR.scans || 0).toLocaleString() },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between gap-2">
                    <span className="text-[10px] text-gray-400">{label}</span>
                    <span className="text-[10px] font-medium text-gray-700 text-right truncate max-w-[150px]">{value}</span>
                  </div>
                ))}
              </div>

              <Link href={`/dashboard/qr/${selectedQR.id}`}
                className="w-full flex items-center justify-center gap-1.5 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-xl transition-colors">
                View Details <ArrowRight size={11} />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom row: Devices + Browsers + OS + Locations + Heatmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-4">

        {/* Devices */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
          <h2 className="font-display font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
            <Smartphone size={14} className="text-gray-400" /> Devices
          </h2>
          {devices.length === 0 ? <p className="text-xs text-gray-400 text-center py-6">No data yet</p> : (
            <DonutChart data={devices} colors={DEVICE_COLORS} />
          )}
        </div>

        {/* Browsers */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
          <h2 className="font-display font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
            <Globe size={14} className="text-gray-400" /> Browsers
          </h2>
          {browsers.length === 0 ? <p className="text-xs text-gray-400 text-center py-6">No data yet</p> : (
            <DonutChart data={browsers} colors={BROWSER_COLORS} />
          )}
        </div>

        {/* OS */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
          <h2 className="font-display font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
            <Smartphone size={14} className="text-gray-400" /> Operating Systems
          </h2>
          {oses.length === 0 ? <p className="text-xs text-gray-400 text-center py-6">No data yet</p> : (
            <DonutChart data={oses} colors={OS_COLORS} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">

        {/* Top Locations */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
          <h2 className="font-display font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
            <MapPin size={14} className="text-gray-400" /> Top Locations
          </h2>
          {locations.length === 0 ? (
            <div className="text-center py-8">
              <MapPin size={28} className="text-gray-200 mx-auto mb-2" />
              <p className="text-xs text-gray-400">No location data yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {locations.map(({ country, count, pct }, i) => (
                <div key={country} className="flex items-center gap-3">
                  <span className="text-base flex-shrink-0">{COUNTRY_FLAGS[country] || '🌐'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-medium text-gray-700">{country}</span>
                      <span className="text-xs font-semibold text-gray-900">{count} <span className="text-gray-400 font-normal">({pct}%)</span></span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scans by Hour Heatmap */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
          <h2 className="font-display font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
            <Clock size={14} className="text-gray-400" /> Scans by Day & Hour
          </h2>
          {scans.length === 0 ? (
            <div className="text-center py-8">
              <BarChart3 size={28} className="text-gray-200 mx-auto mb-2" />
              <p className="text-xs text-gray-400">No scan data yet</p>
            </div>
          ) : (
            <HeatmapChart scans={scans} />
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
        <h2 className="font-display font-semibold text-gray-900 text-sm mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Create QR Code', icon: QrCode, href: '/qr-code-generator', color: 'bg-brand-50 text-brand-600 hover:bg-brand-100' },
            { label: 'View Analytics', icon: BarChart3, href: '/dashboard/analytics', color: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' },
            { label: 'Manage QR Codes', icon: Pencil, href: '/dashboard/qr-codes', color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
            { label: 'Account Settings', icon: TrendingUp, href: '/dashboard/settings', color: 'bg-amber-50 text-amber-600 hover:bg-amber-100' },
          ].map(({ label, icon: Icon, href, color }) => (
            <Link key={label} href={href}
              className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border border-gray-100 transition-all ${color}`}>
              <Icon size={20} />
              <span className="text-xs font-semibold text-center">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
