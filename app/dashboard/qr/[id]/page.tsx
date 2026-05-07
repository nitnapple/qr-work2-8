'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createBrowserClient } from '@/lib/supabase'
import QRCard from '@/components/dashboard/QRCard'
import {
  ArrowLeft, BarChart3, Clock, Copy, CheckCircle,
  Pencil, Trash2, Zap, Globe, Smartphone, MapPin,
  TrendingUp, RefreshCw, ExternalLink, Tag, Calendar,
  AlertCircle, Eye, EyeOff, History, Shield, X,
  Star, StarOff
} from 'lucide-react'

interface QRRecord {
  id: string; name: string; type: string; content: string
  is_dynamic: boolean; scans: number; created_at: string
  status: 'active' | 'paused' | 'archived'; color: string
  custom_slug?: string; tags?: string[]; is_favorite?: boolean
  expires_at?: string; scan_limit?: number; notes?: string
  last_scanned_at?: string; folder?: string
}
interface ScanRecord {
  id: string; scanned_at: string; device: string; browser: string
  os: string; country: string; city: string; state: string
  utm_source?: string; utm_campaign?: string
}
interface RedirectHistory {
  id: string; old_content: string; new_content: string; changed_at: string
}

function aggregate(scans: ScanRecord[], key: keyof ScanRecord, limit = 5) {
  const counts: Record<string, number> = {}
  scans.forEach(s => { const v = (s[key] as string) || 'Unknown'; counts[v] = (counts[v] || 0) + 1 })
  const total = scans.length || 1
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, limit)
    .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
}

export default function QRDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const supabase = createBrowserClient()
  const origin = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://qr-maker.dev')

  const [qr, setQr] = useState<QRRecord | null>(null)
  const [scans, setScans] = useState<ScanRecord[]>([])
  const [history, setHistory] = useState<RedirectHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'settings' | 'history'>('overview')

  // Edit states
  const [editName, setEditName] = useState('')
  const [editContent, setEditContent] = useState('')
  const [editSlug, setEditSlug] = useState('')
  const [editExpiry, setEditExpiry] = useState('')
  const [editScanLimit, setEditScanLimit] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [editTags, setEditTags] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // UI states
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showHistoryRestore, setShowHistoryRestore] = useState<RedirectHistory | null>(null)

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fetchData = useCallback(async () => {
    const { data: qrData } = await supabase.from('qr_codes').select('*').eq('id', id).single()
    if (!qrData) { router.replace('/dashboard/qr-codes'); return }
    setQr(qrData)
    setEditName(qrData.name)
    setEditContent(qrData.content)
    setEditSlug(qrData.custom_slug || '')
    setEditExpiry(qrData.expires_at ? qrData.expires_at.split('T')[0] : '')
    setEditScanLimit(qrData.scan_limit?.toString() || '')
    setEditNotes(qrData.notes || '')
    setEditTags((qrData.tags || []).join(', '))

    const { data: scanData } = await supabase
      .from('qr_scans').select('*').eq('qr_code_id', id)
      .order('scanned_at', { ascending: false }).limit(500)
    if (scanData) setScans(scanData)

    const { data: histData } = await supabase
      .from('qr_redirect_history').select('*').eq('qr_code_id', id)
      .order('changed_at', { ascending: false }).limit(20)
    if (histData) setHistory(histData)

    setLoading(false)
  }, [id, supabase, router])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSave = async () => {
    if (!qr) return
    setSaving(true)
    setSaveError('')

    const newContent = editContent.trim()
    if (!newContent) {
      setSaveError('Destination URL cannot be empty.')
      setSaving(false)
      return
    }

    try {
      const res = await fetch('/api/qr', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: qr.id,
          name: editName.trim() || qr.name,
          content: newContent,
          custom_slug: editSlug.trim() || null,
          expires_at: editExpiry ? new Date(editExpiry).toISOString() : null,
          scan_limit: editScanLimit ? parseInt(editScanLimit) : null,
          notes: editNotes.trim(),
          tags: editTags ? editTags.split(',').map(t => t.trim()).filter(Boolean) : [],
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        setSaveError(result.error || 'Failed to save. Please try again.')
        setSaving(false)
        return
      }

      // Update local state
      const updatedTags = editTags ? editTags.split(',').map(t => t.trim()).filter(Boolean) : []
      setQr(prev => prev ? {
        ...prev,
        name: editName.trim() || prev.name,
        content: newContent,
        custom_slug: editSlug.trim() || undefined,
        tags: updatedTags,
        notes: editNotes.trim(),
        expires_at: editExpiry || undefined,
        scan_limit: editScanLimit ? parseInt(editScanLimit) : undefined,
      } : null)

      if (result.contentChanged) {
        // Refresh history
        setTimeout(async () => {
          const { data } = await supabase
            .from('qr_redirect_history')
            .select('*')
            .eq('qr_code_id', qr.id)
            .order('changed_at', { ascending: false })
            .limit(20)
          if (data) setHistory(data)
        }, 400)
        showToast('Destination updated! QR image stays the same ✅')
      } else {
        showToast('Changes saved!')
      }
    } catch {
      setSaveError('Network error. Check your connection.')
    }

    setSaving(false)
  }

  const handleStatusToggle = async () => {
    if (!qr) return
    const newStatus = qr.status === 'active' ? 'paused' : 'active'
    const { error } = await supabase.from('qr_codes').update({ status: newStatus }).eq('id', qr.id)
    if (error) showToast('Failed to update status', 'error')
    else { setQr(prev => prev ? { ...prev, status: newStatus } : null); showToast(newStatus === 'active' ? 'QR activated' : 'QR paused') }
  }

  const handleFavorite = async () => {
    if (!qr) return
    const { error } = await supabase.from('qr_codes').update({ is_favorite: !qr.is_favorite }).eq('id', qr.id)
    if (!error) setQr(prev => prev ? { ...prev, is_favorite: !prev.is_favorite } : null)
  }

  const handleDelete = async () => {
    if (!qr) return
    setDeleting(true)
    const { error } = await supabase.from('qr_codes').delete().eq('id', qr.id)
    if (error) showToast('Failed to delete', 'error')
    else router.replace('/dashboard/qr-codes')
    setDeleting(false)
  }

  const handleRestoreURL = async (hist: RedirectHistory) => {
    if (!qr) return
    const { error } = await supabase.from('qr_codes').update({
      content: hist.old_content, updated_at: new Date().toISOString()
    }).eq('id', qr.id)
    if (error) { showToast('Failed to restore', 'error'); return }
    setQr(prev => prev ? { ...prev, content: hist.old_content } : null)
    setEditContent(hist.old_content)
    showToast('URL restored! 🔄')
    setShowHistoryRestore(null)
    // Refresh history after trigger fires
    setTimeout(async () => {
      const { data } = await supabase.from('qr_redirect_history')
        .select('*').eq('qr_code_id', qr.id)
        .order('changed_at', { ascending: false }).limit(20)
      if (data) setHistory(data)
    }, 500)
  }

  const copy = (text: string) => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!qr) return null

  const trackingUrl = `${origin}/r/${qr.custom_slug || qr.id}`
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const ds = d.toISOString().split('T')[0]
    return { day: d.toLocaleDateString('en-US', { weekday: 'short' }), count: scans.filter(s => s.scanned_at?.startsWith(ds)).length }
  })
  const maxBar = Math.max(...last7.map(d => d.count), 1)
  const devices = aggregate(scans, 'device')
  const browsers = aggregate(scans, 'browser')
  const locations = aggregate(scans, 'state')
  const isExpired = qr.expires_at ? new Date(qr.expires_at) < new Date() : false
  const isLimitReached = qr.scan_limit ? qr.scans >= qr.scan_limit : false

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' },
    { id: 'history', label: `History ${history.length > 0 ? `(${history.length})` : ''}` },
  ] as const

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${
          toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-500 text-white'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/dashboard/qr-codes" className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 mt-0.5">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-2xl font-bold text-gray-900 truncate">{qr.name}</h1>
            {qr.is_dynamic && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-600 text-xs font-semibold rounded-full border border-purple-100">
                <Zap size={10} /> Dynamic
              </span>
            )}
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
              qr.status === 'active' && !isExpired && !isLimitReached ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
              qr.status === 'paused' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
              'bg-red-50 text-red-500 border border-red-100'
            }`}>
              {isExpired ? 'Expired' : isLimitReached ? 'Limit reached' : qr.status}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1 truncate">{trackingUrl}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={handleFavorite} className={`p-2 rounded-xl transition-colors ${qr.is_favorite ? 'text-amber-400 bg-amber-50' : 'text-gray-300 hover:text-amber-400 hover:bg-amber-50'}`}>
            {qr.is_favorite ? <Star size={18} className="fill-amber-400" /> : <StarOff size={18} />}
          </button>
          <button onClick={handleStatusToggle} className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl border transition-colors ${
            qr.status === 'active' ? 'border-amber-200 text-amber-600 hover:bg-amber-50' : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
          }`}>
            {qr.status === 'active' ? <><EyeOff size={14} /> Pause</> : <><Eye size={14} /> Activate</>}
          </button>
          <button onClick={() => setShowDeleteConfirm(true)} className="p-2 rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors">
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Top cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total scans', value: qr.scans.toLocaleString(), icon: BarChart3, color: 'bg-brand-50 text-brand-600' },
          { label: 'Last 7 days', value: last7.reduce((a,b)=>a+b.count,0), icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Last scan', value: qr.last_scanned_at ? new Date(qr.last_scanned_at).toLocaleDateString() : '—', icon: Clock, color: 'bg-purple-50 text-purple-600' },
          { label: 'Scan limit', value: qr.scan_limit ? `${qr.scans}/${qr.scan_limit}` : 'Unlimited', icon: Shield, color: 'bg-amber-50 text-amber-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4 flex items-start gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}><Icon size={16} /></div>
            <div><p className="text-xs text-gray-400 font-medium">{label}</p><p className="font-display text-xl font-bold text-gray-900 mt-0.5">{value}</p></div>
          </div>
        ))}
      </div>

      {/* Main panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: QR preview */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 flex flex-col items-center gap-4">
          <QRCard
            content={qr.is_dynamic ? trackingUrl : qr.content}
            color={qr.color}
            size={200}
            showDownload={true}
          />

          {/* Tracking URL */}
          <div className="w-full">
            <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Tracking URL</p>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5">
              <span className="text-xs text-gray-600 flex-1 truncate font-mono">{trackingUrl}</span>
              <button onClick={() => copy(trackingUrl)} className="text-brand-600 flex-shrink-0 p-1">
                {copied ? <CheckCircle size={14} className="text-emerald-600" /> : <Copy size={14} />}
              </button>
              <a href={trackingUrl} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-600 flex-shrink-0 p-1">
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Tags */}
          {qr.tags && qr.tags.length > 0 && (
            <div className="w-full flex flex-wrap gap-1.5">
              {qr.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  <Tag size={9} /> {tag}
                </span>
              ))}
            </div>
          )}

          {/* Metadata */}
          <div className="w-full space-y-2 pt-2 border-t border-gray-50">
            {[
              { label: 'Type', value: qr.type },
              { label: 'Created', value: new Date(qr.created_at).toLocaleDateString() },
              { label: 'Custom slug', value: qr.custom_slug || 'None' },
              qr.expires_at ? { label: 'Expires', value: new Date(qr.expires_at).toLocaleDateString() } : null,
            ].filter(Boolean).map(item => (
              <div key={item!.label} className="flex justify-between gap-2">
                <span className="text-xs text-gray-400">{item!.label}</span>
                <span className="text-xs font-medium text-gray-700 text-right">{item!.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Tabs */}
        <div className="lg:col-span-2 space-y-4">

          {/* Tab nav */}
          <div className="flex bg-gray-100 rounded-xl p-1 gap-0.5">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === t.id ? 'bg-white text-gray-900 shadow-soft' : 'text-gray-500 hover:text-gray-700'
                }`}>{t.label}</button>
            ))}
          </div>

          {/* Overview tab */}
          {activeTab === 'overview' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 space-y-5">
              <div>
                <h3 className="font-display font-semibold text-gray-900 mb-4">Scan trend — last 7 days</h3>
                <div className="flex items-end gap-2 h-28">
                  {last7.map(({ day, count }) => (
                    <div key={day} className="flex-1 flex flex-col items-center gap-1">
                      <div className={`w-full rounded-t-md transition-all ${count > 0 ? 'bg-brand-200 hover:bg-brand-500' : 'bg-gray-100'}`}
                        style={{ height: `${(count / maxBar) * 100}%`, minHeight: 4 }} title={`${count} scans`} />
                      <span className="text-[10px] text-gray-400">{day}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-3 flex items-center gap-1.5"><Smartphone size={12} /> Top Devices</p>
                  {devices.length === 0 ? <p className="text-xs text-gray-300">No data yet</p> : devices.map(({ name, count, pct }) => (
                    <div key={name} className="flex items-center gap-2 mb-2">
                      <div className="flex-1 min-w-0"><p className="text-xs text-gray-700 truncate">{name}</p>
                        <div className="h-1.5 bg-gray-100 rounded-full mt-1"><div className="h-full bg-brand-400 rounded-full" style={{ width: `${pct}%` }} /></div>
                      </div>
                      <span className="text-xs font-semibold text-gray-700 flex-shrink-0">{count}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-3 flex items-center gap-1.5"><MapPin size={12} /> Top Locations</p>
                  {locations.length === 0 ? <p className="text-xs text-gray-300">No data yet</p> : locations.map(({ name, count }) => (
                    <div key={name} className="flex justify-between mb-2">
                      <span className="text-xs text-gray-700 truncate">{name || 'Unknown'}</span>
                      <span className="text-xs font-semibold text-gray-700 ml-2">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Analytics tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Globe size={15} className="text-gray-400" /> Browsers</h3>
                {browsers.length === 0 ? <p className="text-sm text-gray-400 text-center py-6">No scan data yet</p> : browsers.map(({ name, count, pct }) => (
                  <div key={name} className="mb-3">
                    <div className="flex justify-between mb-1"><span className="text-sm text-gray-700">{name}</span><span className="text-sm font-semibold">{count} ({pct}%)</span></div>
                    <div className="h-2 bg-gray-100 rounded-full"><div className="h-full bg-purple-400 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                ))}
              </div>
              {/* Recent scans feed */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><TrendingUp size={15} className="text-gray-400" /> Recent Scans</h3>
                {scans.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 size={32} className="text-gray-200 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">No scans yet. Share your QR code to start tracking.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="text-gray-400 font-semibold border-b border-gray-50">
                        <th className="text-left pb-2 pr-3">Time</th><th className="text-left pb-2 pr-3">Device</th>
                        <th className="text-left pb-2 pr-3">Browser</th><th className="text-left pb-2">Location</th>
                      </tr></thead>
                      <tbody className="divide-y divide-gray-50">
                        {scans.slice(0, 20).map(s => (
                          <tr key={s.id} className="hover:bg-gray-50">
                            <td className="py-2.5 pr-3 text-gray-500 whitespace-nowrap">{new Date(s.scanned_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                            <td className="py-2.5 pr-3 text-gray-700">{s.device || '—'}</td>
                            <td className="py-2.5 pr-3 text-gray-700">{s.browser || '—'}</td>
                            <td className="py-2.5 text-gray-700">{s.city ? `${s.city}, ${s.state}` : s.state || s.country || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Settings tab */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 space-y-4">
              <h3 className="font-display font-semibold text-gray-900">Edit QR Code</h3>

              <div><label className="text-xs font-semibold text-gray-600 mb-1.5 block">Name</label>
                <input value={editName} onChange={e => setEditName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all" />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1.5">
                  Destination URL
                  {qr.is_dynamic && <span className="text-emerald-600 font-normal">— QR stays the same after changing</span>}
                </label>
                <textarea value={editContent} onChange={e => setEditContent(e.target.value)} rows={2}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all resize-none font-mono" />
              </div>

              <div><label className="text-xs font-semibold text-gray-600 mb-1.5 block">Custom slug <span className="text-gray-400 font-normal">(e.g. "restaurant-menu" → qr-maker.dev/r/restaurant-menu)</span></label>
                <div className="flex items-center gap-2 border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-brand-100 focus-within:border-brand-400">
                  <span className="px-3 py-2.5 text-xs text-gray-400 bg-gray-50 border-r border-gray-200 whitespace-nowrap">/r/</span>
                  <input value={editSlug} onChange={e => setEditSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    placeholder="your-custom-slug" className="flex-1 px-3 py-2.5 text-sm outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1.5"><Calendar size={11} /> Expiry date</label>
                  <input type="date" value={editExpiry} onChange={e => setEditExpiry(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all" />
                </div>
                <div><label className="text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1.5"><Shield size={11} /> Scan limit</label>
                  <input type="number" value={editScanLimit} onChange={e => setEditScanLimit(e.target.value)} placeholder="Unlimited"
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all" />
                </div>
              </div>

              <div><label className="text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1.5"><Tag size={11} /> Tags <span className="text-gray-400 font-normal">(comma separated)</span></label>
                <input value={editTags} onChange={e => setEditTags(e.target.value)} placeholder="marketing, campaign-1, summer"
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all" />
              </div>

              <div><label className="text-xs font-semibold text-gray-600 mb-1.5 block">Pause message <span className="text-gray-400 font-normal">(shown when QR is paused)</span></label>
                <input value={editNotes} onChange={e => setEditNotes(e.target.value)} placeholder="This QR code is temporarily unavailable."
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all" />
              </div>

              {saveError && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={11} /> {saveError}</p>}

              <button onClick={handleSave} disabled={saving}
                className="w-full btn-primary justify-center py-3 gap-2 disabled:opacity-50">
                {saving ? <><RefreshCw size={14} className="animate-spin" /> Saving…</> : 'Save changes'}
              </button>
            </div>
          )}

          {/* History tab */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5">
              <h3 className="font-display font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <History size={15} className="text-gray-400" /> Redirect History
              </h3>
              {history.length === 0 ? (
                <div className="text-center py-10">
                  <History size={32} className="text-gray-200 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">No changes recorded yet.</p>
                  <p className="text-xs text-gray-300 mt-1">Every destination URL change will appear here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map(h => (
                    <div key={h.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div>
                            <p className="text-[10px] text-gray-400 font-semibold uppercase mb-0.5">Changed from</p>
                            <p className="text-xs text-gray-500 truncate font-mono">{h.old_content}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-400 font-semibold uppercase mb-0.5">Changed to</p>
                            <p className="text-xs text-gray-800 truncate font-mono">{h.new_content}</p>
                          </div>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <p className="text-[10px] text-gray-400">{new Date(h.changed_at).toLocaleDateString()}</p>
                          <p className="text-[10px] text-gray-400">{new Date(h.changed_at).toLocaleTimeString()}</p>
                          <button
                            onClick={() => setShowHistoryRestore(h)}
                            className="mt-2 text-[10px] text-brand-600 font-semibold hover:text-brand-700"
                          >
                            Restore →
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Restore confirmation modal */}
      {showHistoryRestore && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <h3 className="font-display font-semibold text-gray-900 mb-2">Restore this URL?</h3>
            <p className="text-sm text-gray-500 mb-4">This will immediately redirect scans to the old destination:</p>
            <p className="text-sm font-mono text-gray-700 bg-gray-50 px-3 py-2 rounded-xl mb-5 break-all">{showHistoryRestore.old_content}</p>
            <div className="flex gap-3">
              <button onClick={() => setShowHistoryRestore(null)} className="flex-1 btn-secondary justify-center py-2.5">Cancel</button>
              <button onClick={() => handleRestoreURL(showHistoryRestore)} className="flex-1 btn-primary justify-center py-2.5">Restore</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><Trash2 size={20} className="text-red-500" /></div>
            <h3 className="font-display font-semibold text-gray-900 text-center mb-2">Delete this QR code?</h3>
            <p className="text-sm text-gray-500 text-center mb-6">All scan history will be lost. This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 btn-secondary justify-center py-2.5">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-medium text-sm rounded-xl transition-colors">
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
