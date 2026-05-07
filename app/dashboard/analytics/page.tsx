'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createBrowserClient } from '@/lib/supabase'
import {
  BarChart3, TrendingUp, Globe, Smartphone,
  ChevronDown, QrCode, MapPin, Clock, RefreshCw,
  ArrowUpRight, Monitor, Download, Zap, Lock,
  ArrowUp, ArrowDown
} from 'lucide-react'

interface QRRecord { id: string; name: string; type: string; scans: number; is_dynamic: boolean }
interface ScanRecord {
  id: string; qr_code_id: string; scanned_at: string
  device: string; browser: string; os: string
  country: string; city: string; state: string
  utm_source?: string; utm_campaign?: string
}

const QR_ALL = { id: 'all', name: 'All QR Codes' }
const RANGE_OPTIONS = [
  { label: '7 days', value: 7 },
  { label: '30 days', value: 30 },
  { label: '90 days', value: 90 },
]
const COUNTRY_FLAGS: Record<string, string> = {
  US:'🇺🇸',IN:'🇮🇳',GB:'🇬🇧',CA:'🇨🇦',AU:'🇦🇺',DE:'🇩🇪',FR:'🇫🇷',JP:'🇯🇵',BR:'🇧🇷',MX:'🇲🇽',
  SG:'🇸🇬',NZ:'🇳🇿',AE:'🇦🇪',NL:'🇳🇱',SE:'🇸🇪',NO:'🇳🇴',DK:'🇩🇰',CH:'🇨🇭',IT:'🇮🇹',ES:'🇪🇸'
}

function aggregate(items: ScanRecord[], key: keyof ScanRecord, limit = 6) {
  const counts: Record<string, number> = {}
  items.forEach(s => { const v = (s[key] as string) || 'Unknown'; counts[v] = (counts[v] || 0) + 1 })
  const total = items.length || 1
  return Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0, limit)
    .map(([name, count]) => ({ name, count, pct: Math.round((count/total)*100) }))
}

// SVG Bar chart
function MiniBarChart({ data, color='#4f46e5' }: { data: {label:string;value:number}[]; color?:string }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-1 h-16">
      {data.map(({ label, value }) => (
        <div key={label} className="flex-1 flex flex-col items-center gap-0.5 group relative">
          <div
            className="w-full rounded-t-sm transition-all cursor-pointer"
            style={{ height: `${(value/max)*100}%`, minHeight: 3, background: value > 0 ? color : '#f1f5f9', opacity: value > 0 ? 1 : 0.4 }}
            title={`${label}: ${value}`}
          />
        </div>
      ))}
    </div>
  )
}

// Horizontal bar list
function HBarList({ data, color }: { data: {name:string;count:number;pct:number}[]; color: string }) {
  return (
    <div className="space-y-2.5">
      {data.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-4">No data yet</p>
      ) : data.map(({ name, count, pct }) => (
        <div key={name}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-700 font-medium truncate max-w-[65%]">{name}</span>
            <span className="text-xs font-semibold text-gray-900 flex-shrink-0 ml-2">{count} <span className="text-gray-400 font-normal text-[10px]">({pct}%)</span></span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// Heatmap
function Heatmap({ scans }: { scans: ScanRecord[] }) {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const grid = days.map((_, di) =>
    Array.from({ length: 24 }, (_, h) =>
      scans.filter(s => { const d = new Date(s.scanned_at); return d.getDay() === (di+1)%7 && d.getHours() === h }).length
    )
  )
  const max = Math.max(...grid.flat(), 1)
  const hours = [0,3,6,9,12,15,18,21,23]
  return (
    <div>
      <div className="flex gap-1 mb-1 ml-8">
        {Array.from({length:24},(_,h) => (
          <div key={h} className="flex-1 text-center" style={{fontSize:8,color:'#9ca3af'}}>
            {hours.includes(h) ? (h===0?'12a':h<12?h+'a':h===12?'12p':(h-12)+'p') : ''}
          </div>
        ))}
      </div>
      {days.map((day,di) => (
        <div key={day} className="flex items-center gap-1 mb-0.5">
          <div className="w-7 text-right pr-1" style={{fontSize:9,color:'#9ca3af'}}>{day}</div>
          {grid[di].map((count,h) => {
            const pct = count/max
            return (
              <div key={h} className="flex-1 aspect-square rounded-sm cursor-pointer transition-all hover:scale-110"
                style={{background: pct>0 ? `rgba(79,70,229,${0.12+pct*0.88})` : '#f1f5f9'}}
                title={`${day} ${h}:00 — ${count} scans`} />
            )
          })}
        </div>
      ))}
      <div className="flex items-center gap-1.5 mt-2 justify-end">
        <span style={{fontSize:9,color:'#9ca3af'}}>Less</span>
        {[0.12,0.35,0.55,0.75,1].map(v=>(
          <div key={v} className="w-3 h-3 rounded-sm" style={{background:`rgba(79,70,229,${v})`}} />
        ))}
        <span style={{fontSize:9,color:'#9ca3af'}}>More</span>
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const supabase = createBrowserClient()
  const [qrCodes, setQrCodes] = useState<QRRecord[]>([])
  const [scans, setScans] = useState<ScanRecord[]>([])
  const [prevScans, setPrevScans] = useState<ScanRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedQR, setSelectedQR] = useState('all')
  const [range, setRange] = useState(30)
  const [qrOpen, setQrOpen] = useState(false)
  const [rangeOpen, setRangeOpen] = useState(false)
  const [activeBreakdown, setActiveBreakdown] = useState<'device'|'browser'|'os'>('device')

  const fetchData = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: qrs } = await supabase
      .from('qr_codes').select('id,name,type,scans,is_dynamic')
      .eq('user_id', user.id).order('scans', { ascending: false })
    if (qrs) setQrCodes(qrs as QRRecord[])

    if (qrs && qrs.length > 0) {
      const ids = qrs.map(q => q.id)
      const since = new Date(); since.setDate(since.getDate() - range)
      const prevSince = new Date(); prevSince.setDate(prevSince.getDate() - range * 2)

      const [{ data: curr }, { data: prev }] = await Promise.all([
        supabase.from('qr_scans').select('*').in('qr_code_id', ids)
          .gte('scanned_at', since.toISOString())
          .order('scanned_at', { ascending: false }).limit(2000),
        supabase.from('qr_scans').select('id,scanned_at,qr_code_id').in('qr_code_id', ids)
          .gte('scanned_at', prevSince.toISOString())
          .lt('scanned_at', since.toISOString()).limit(2000),
      ])
      if (curr) setScans(curr as ScanRecord[])
      if (prev) setPrevScans(prev as ScanRecord[])
    }
    setLoading(false)
  }, [supabase, range])

  useEffect(() => { fetchData() }, [fetchData])

  const filtered = selectedQR === 'all' ? scans : scans.filter(s => s.qr_code_id === selectedQR)
  const prevFiltered = selectedQR === 'all' ? prevScans : prevScans.filter(s => s.qr_code_id === selectedQR)

  const total = filtered.length
  const prevTotal = prevFiltered.length
  const growthPct = prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : total > 0 ? 100 : 0
  const totalAllTime = qrCodes.reduce((a,q) => a + (q.scans||0), 0)
  const uniqueCount = new Set(filtered.map(s => s.id)).size

  // Chart
  const chartData = Array.from({ length: range > 30 ? 30 : range }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - ((range > 30 ? 30 : range) - 1 - i))
    const ds = d.toISOString().split('T')[0]
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: filtered.filter(s => s.scanned_at?.startsWith(ds)).length
    }
  })
  const maxBar = Math.max(...chartData.map(d => d.value), 1)

  // Breakdowns
  const devices  = aggregate(filtered, 'device')
  const browsers = aggregate(filtered, 'browser')
  const oses     = aggregate(filtered, 'os')
  const locations = aggregate(filtered, 'country')
  const cities    = aggregate(filtered, 'city')

  // Best hour
  const hourly = Array.from({length:24},(_,h) => ({
    h, count: filtered.filter(s => new Date(s.scanned_at).getHours() === h).length
  }))
  const peakHour = hourly.reduce((a,b) => b.count > a.count ? b : a, { h: 0, count: 0 })
  const peakLabel = peakHour.h === 0 ? '12am' : peakHour.h < 12 ? `${peakHour.h}am` : peakHour.h === 12 ? '12pm' : `${peakHour.h-12}pm`

  const selectedName = selectedQR === 'all' ? 'All QR Codes' : qrCodes.find(q => q.id === selectedQR)?.name || 'All'

  const exportCSV = () => {
    const rows = [
      ['Time', 'QR Code', 'Device', 'Browser', 'OS', 'Country', 'City', 'State'],
      ...filtered.map(s => {
        const qr = qrCodes.find(q => q.id === s.qr_code_id)
        return [s.scanned_at, qr?.name || '', s.device, s.browser, s.os, s.country, s.city, s.state]
      })
    ]
    const csv = rows.map(r => r.map(v => `"${v||''}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `qr-analytics-${new Date().toISOString().split('T')[0]}.csv`; a.click()
  }

  const breakdownData = activeBreakdown === 'device' ? devices : activeBreakdown === 'browser' ? browsers : oses
  const breakdownColors = { device: '#4f46e5', browser: '#7c3aed', os: '#0891b2' }

  return (
    <div className="max-w-6xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-400 mt-0.5">Real-time scan intelligence for your QR codes</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">

          {/* QR selector */}
          <div className="relative">
            <button onClick={() => { setQrOpen(!qrOpen); setRangeOpen(false) }}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-soft transition-all">
              <QrCode size={13} className="text-gray-400" />
              <span className="max-w-[130px] truncate">{selectedName}</span>
              <ChevronDown size={13} className="text-gray-400 flex-shrink-0" />
            </button>
            {qrOpen && (
              <div className="absolute right-0 top-11 bg-white border border-gray-100 rounded-2xl shadow-xl z-20 w-56 py-2 overflow-hidden">
                {[QR_ALL, ...qrCodes].map(opt => (
                  <button key={opt.id} onClick={() => { setSelectedQR(opt.id); setQrOpen(false) }}
                    className={`flex items-center gap-2.5 w-full px-4 py-2.5 text-sm transition-colors ${
                      selectedQR === opt.id ? 'text-brand-600 bg-brand-50 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                    }`}>
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${selectedQR === opt.id ? 'bg-brand-600' : 'bg-transparent'}`} />
                    <span className="truncate">{opt.name}</span>
                    {selectedQR === opt.id && <span className="ml-auto text-brand-600 text-xs">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Range selector */}
          <div className="relative">
            <button onClick={() => { setRangeOpen(!rangeOpen); setQrOpen(false) }}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-soft transition-all">
              <Clock size={13} className="text-gray-400" />
              Last {range} days
              <ChevronDown size={13} className="text-gray-400" />
            </button>
            {rangeOpen && (
              <div className="absolute right-0 top-11 bg-white border border-gray-100 rounded-2xl shadow-xl z-20 w-40 py-2">
                {RANGE_OPTIONS.map(r => (
                  <button key={r.value} onClick={() => { setRange(r.value); setRangeOpen(false) }}
                    className={`flex items-center justify-between w-full px-4 py-2.5 text-sm transition-colors ${
                      range === r.value ? 'text-brand-600 bg-brand-50 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                    }`}>
                    {r.label} {range === r.value && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button onClick={fetchData} className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-soft transition-all" title="Refresh">
            <RefreshCw size={14} className={`text-gray-400 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button onClick={exportCSV} disabled={filtered.length === 0}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-soft transition-all disabled:opacity-40">
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      {(qrOpen || rangeOpen) && <div className="fixed inset-0 z-10" onClick={() => { setQrOpen(false); setRangeOpen(false) }} />}

      {/* No QR codes */}
      {!loading && qrCodes.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-16 text-center">
          <BarChart3 size={40} className="text-gray-200 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-gray-900 mb-2">No analytics yet</h3>
          <p className="text-sm text-gray-400 mb-5">Create and share a QR code to start seeing data here.</p>
          <Link href="/qr-code-generator" className="btn-primary gap-2 inline-flex"><QrCode size={15} /> Create QR Code</Link>
        </div>
      )}

      {qrCodes.length > 0 && (
        <>
          {/* 4 stat cards with growth indicators */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Scans (all time)', value: totalAllTime.toLocaleString(), icon: BarChart3, color: 'bg-brand-600', textColor: 'text-white', growth: null },
              { label: `Scans last ${range} days`, value: total, icon: TrendingUp, color: 'bg-white', textColor: 'text-gray-900', growth: growthPct },
              { label: 'Unique scans', value: uniqueCount, icon: Zap, color: 'bg-white', textColor: 'text-gray-900', growth: null },
              { label: 'Peak hour', value: total > 0 ? peakLabel : '—', icon: Clock, color: 'bg-white', textColor: 'text-gray-900', growth: null },
            ].map(({ label, value, icon: Icon, color, textColor, growth }) => (
              <div key={label} className={`rounded-2xl border p-5 shadow-soft ${color === 'bg-brand-600' ? 'bg-brand-600 border-brand-700' : 'bg-white border-gray-100'}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color === 'bg-brand-600' ? 'bg-white/20' : 'bg-gray-50'}`}>
                  <Icon size={16} className={color === 'bg-brand-600' ? 'text-white' : 'text-brand-600'} />
                </div>
                <p className={`font-display text-2xl font-bold ${textColor}`}>{loading ? '—' : value}</p>
                <div className="flex items-center justify-between mt-1">
                  <p className={`text-xs font-medium ${color === 'bg-brand-600' ? 'text-brand-100' : 'text-gray-400'}`}>{label}</p>
                  {growth !== null && !loading && (
                    <span className={`flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      growth > 0 ? 'bg-emerald-100 text-emerald-700' : growth < 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {growth > 0 ? <ArrowUp size={8} /> : growth < 0 ? <ArrowDown size={8} /> : null}
                      {Math.abs(growth)}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Scan trend chart */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-display font-semibold text-gray-900">Scan Trend</h2>
                <p className="text-xs text-gray-400 mt-0.5">{selectedName} · {total} scans in last {range} days
                  {growthPct !== 0 && (
                    <span className={`ml-2 font-semibold ${growthPct > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {growthPct > 0 ? '↑' : '↓'} {Math.abs(growthPct)}% vs previous period
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-3 h-3 rounded-sm bg-brand-500" />
                <span>Scans per day</span>
              </div>
            </div>

            {loading ? (
              <div className="h-44 bg-gray-50 rounded-xl animate-pulse" />
            ) : (
              <>
                <div className="flex items-end gap-1.5 h-44 mb-3">
                  {chartData.map(({ label, value }) => (
                    <div key={label} className="flex-1 flex flex-col items-center gap-0.5 group relative">
                      {value > 0 && (
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                          {label}: {value}
                        </div>
                      )}
                      <div
                        className="w-full rounded-t-md transition-all hover:opacity-80 cursor-pointer"
                        style={{ height: `${(value/maxBar)*100}%`, minHeight: 3, background: value > 0 ? '#4f46e5' : '#f1f5f9' }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 px-1">
                  <span>{chartData[0]?.label}</span>
                  <span>{chartData[Math.floor(chartData.length/2)]?.label}</span>
                  <span>{chartData[chartData.length-1]?.label}</span>
                </div>
              </>
            )}

            {/* Chart summary row */}
            <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-50">
              {[
                { label: 'Highest day', value: Math.max(...chartData.map(d=>d.value)).toLocaleString() },
                { label: 'Daily average', value: Math.round(total / Math.max(range, 1)).toLocaleString() },
                { label: 'Total this period', value: total.toLocaleString() },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <p className="font-display text-xl font-bold text-gray-900">{loading ? '—' : value}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Breakdown + Locations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Device / Browser / OS breakdown */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-gray-900">Tech Breakdown</h2>
                <div className="flex bg-gray-100 rounded-xl p-1 gap-0.5">
                  {(['device','browser','os'] as const).map(tab => (
                    <button key={tab} onClick={() => setActiveBreakdown(tab)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                        activeBreakdown === tab ? 'bg-white shadow-soft text-gray-900' : 'text-gray-500'
                      }`}>{tab}</button>
                  ))}
                </div>
              </div>
              {loading ? (
                <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-8 bg-gray-50 rounded-xl animate-pulse" />)}</div>
              ) : (
                <>
                  <HBarList data={breakdownData} color={breakdownColors[activeBreakdown]} />
                  {/* Mini sparklines */}
                  {breakdownData.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-50">
                      <p className="text-[10px] text-gray-400 mb-2">Daily trend — {breakdownData[0]?.name}</p>
                      <MiniBarChart
                        data={chartData.map(d => ({ ...d, value: d.value }))}
                        color={breakdownColors[activeBreakdown]}
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Locations */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-gray-900 flex items-center gap-2">
                  <MapPin size={16} className="text-gray-400" /> Locations
                </h2>
                <div className="flex bg-gray-100 rounded-xl p-1 gap-0.5">
                  {['country','city'].map(t => (
                    <button key={t} onClick={() => {}}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize bg-white shadow-soft text-gray-900">
                      {t === 'country' ? 'Country' : 'City'}
                    </button>
                  ))}
                </div>
              </div>
              {loading ? (
                <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-10 bg-gray-50 rounded-xl animate-pulse" />)}</div>
              ) : locations.length === 0 ? (
                <div className="text-center py-10">
                  <Globe size={32} className="text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No location data yet</p>
                  <p className="text-xs text-gray-300 mt-1">Location data appears after first scans in production</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {locations.map(({ name, count, pct }, i) => (
                    <div key={name} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                      <span className="text-lg flex-shrink-0">{COUNTRY_FLAGS[name] || '🌐'}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">{name || 'Unknown'}</span>
                          <span className="text-sm font-bold text-gray-900 ml-2">{count}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, background: `hsl(${230 + i * 15}, 70%, 55%)` }} />
                        </div>
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0 w-8 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Heatmap + Top QRs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Heatmap */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display font-semibold text-gray-900 flex items-center gap-2">
                    <Clock size={15} className="text-gray-400" /> Scan Heatmap
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Best times to share your QR codes</p>
                </div>
                {total > 0 && (
                  <div className="text-right">
                    <p className="text-xs font-semibold text-brand-600">Peak: {peakLabel}</p>
                    <p className="text-[10px] text-gray-400">{peakHour.count} scans</p>
                  </div>
                )}
              </div>
              {loading ? (
                <div className="h-32 bg-gray-50 rounded-xl animate-pulse" />
              ) : scans.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-400">No scan data yet</div>
              ) : (
                <Heatmap scans={filtered} />
              )}
            </div>

            {/* Top QR Codes */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-gray-900 flex items-center gap-2">
                  <QrCode size={15} className="text-gray-400" /> Top QR Codes
                </h2>
                <Link href="/dashboard/qr-codes" className="text-xs text-brand-600 font-semibold hover:text-brand-700 flex items-center gap-1">
                  Manage <ArrowUpRight size={12} />
                </Link>
              </div>
              {loading ? (
                <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-12 bg-gray-50 rounded-xl animate-pulse" />)}</div>
              ) : qrCodes.length === 0 ? (
                <div className="text-center py-8"><p className="text-sm text-gray-400">No QR codes yet</p></div>
              ) : (
                <div className="space-y-2">
                  {qrCodes.slice(0, 5).map(({ id, name, type, scans: s, is_dynamic }, i) => {
                    const periodScans = filtered.filter(sc => sc.qr_code_id === id).length
                    const maxS = qrCodes[0]?.scans || 1
                    return (
                      <Link key={id} href={`/dashboard/qr/${id}`}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          i===0?'bg-amber-100 text-amber-600':i===1?'bg-gray-200 text-gray-600':i===2?'bg-orange-100 text-orange-600':'bg-gray-100 text-gray-400'
                        }`}>{i+1}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-brand-600 transition-colors">{name}</p>
                            {is_dynamic && <span className="text-[9px] text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0 flex items-center gap-0.5"><Zap size={7}/>Dynamic</span>}
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-300 rounded-full transition-all" style={{ width: `${(s/maxS)*100}%` }} />
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-bold text-gray-900">{(s||0).toLocaleString()}</p>
                          <p className="text-[10px] text-brand-600 font-medium">{periodScans} this period</p>
                        </div>
                        <ArrowUpRight size={13} className="text-gray-300 group-hover:text-brand-500 transition-colors flex-shrink-0" />
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recent scans table */}
          {filtered.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display font-semibold text-gray-900 flex items-center gap-2">
                  <Monitor size={15} className="text-gray-400" /> Recent Scans
                  <span className="text-xs text-gray-400 font-normal bg-gray-100 px-2 py-0.5 rounded-full">{filtered.length} total</span>
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-50">
                      <th className="text-left pb-3 pr-4 font-semibold text-gray-400 uppercase tracking-wider">Time</th>
                      <th className="text-left pb-3 pr-4 font-semibold text-gray-400 uppercase tracking-wider">QR Code</th>
                      <th className="text-left pb-3 pr-4 font-semibold text-gray-400 uppercase tracking-wider">Device</th>
                      <th className="text-left pb-3 pr-4 font-semibold text-gray-400 uppercase tracking-wider">Browser</th>
                      <th className="text-left pb-3 font-semibold text-gray-400 uppercase tracking-wider">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.slice(0, 25).map(s => {
                      const qr = qrCodes.find(q => q.id === s.qr_code_id)
                      return (
                        <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-3 pr-4 text-gray-500 whitespace-nowrap">
                            {new Date(s.scanned_at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}
                          </td>
                          <td className="py-3 pr-4">
                            <Link href={`/dashboard/qr/${s.qr_code_id}`} className="font-medium text-gray-800 hover:text-brand-600 transition-colors truncate max-w-[120px] block">
                              {qr?.name || '—'}
                            </Link>
                          </td>
                          <td className="py-3 pr-4 text-gray-600">{s.device || '—'}</td>
                          <td className="py-3 pr-4 text-gray-600">{s.browser || '—'}</td>
                          <td className="py-3 text-gray-600">
                            {s.city ? `${COUNTRY_FLAGS[s.country]||'🌐'} ${s.city}${s.state ? `, ${s.state}` : ''}` : s.country ? `${COUNTRY_FLAGS[s.country]||'🌐'} ${s.country}` : '—'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Upgrade CTA */}
          <div className="bg-gradient-to-r from-brand-600 via-brand-700 to-purple-700 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Lock size={18} className="text-white" />
              </div>
              <div>
                <p className="font-display font-bold text-white text-lg">Unlock Pro Analytics</p>
                <p className="text-brand-100 text-sm mt-1">CSV export · 90-day history · Email reports · API access · Unlimited dynamic QRs</p>
              </div>
            </div>
            <Link href="/pricing" className="bg-white text-brand-700 font-bold text-sm px-6 py-3 rounded-xl hover:bg-brand-50 transition-colors whitespace-nowrap flex-shrink-0 flex items-center gap-2 shadow-lg">
              View Analytics
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
