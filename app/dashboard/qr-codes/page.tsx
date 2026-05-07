'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@/lib/supabase'
import QRCard from '@/components/dashboard/QRCard'
import {
  QrCode, Search, Plus, BarChart3,
  Pencil, Trash2, MoreVertical, Clock,
  X, Zap, AlertCircle, CheckCircle,
  Copy, Eye, EyeOff
} from 'lucide-react'

interface QRRecord {
  id: string
  name: string
  type: string
  content: string
  is_dynamic: boolean
  scans: number
  created_at: string
  status: 'active' | 'paused'
  color: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  style_config?: Record<string, any> | null
}

const TYPE_ICONS: Record<string, string> = {
  URL: '🔗', vCard: '👤', WiFi: '📶', Review: '⭐',
  Coupon: '🎟', Social: '🌐', Event: '📅', PDF: '📄',
  Payment: '💳', Email: '✉️', SMS: '💬', Phone: '📞',
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days}d ago`
}

export default function QRCodesPage() {
  const supabase = createBrowserClient()
  const router = useRouter()
  const [qrCodes, setQrCodes] = useState<QRRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'dynamic' | 'static'>('all')
  const [menuOpen, setMenuOpen] = useState<string | null>(null)
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [renameId, setRenameId] = useState<string | null>(null)
  const [renameName, setRenameName] = useState('')
  const [renaming, setRenaming] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://qr-maker.dev'

  const fetchQRCodes = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data, error } = await supabase
      .from('qr_codes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (!error && data) setQrCodes(data)
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchQRCodes() }, [fetchQRCodes])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    const { error } = await supabase.from('qr_codes').delete().eq('id', deleteId)
    if (error) showToast('Failed to delete', 'error')
    else { setQrCodes(prev => prev.filter(q => q.id !== deleteId)); showToast('QR code deleted') }
    setDeleteId(null)
    setDeleting(false)
  }

  const handleRename = async () => {
    if (!renameId || !renameName.trim()) return
    setRenaming(true)
    const { error } = await supabase.from('qr_codes').update({ name: renameName.trim() }).eq('id', renameId)
    if (error) showToast('Failed to rename', 'error')
    else { setQrCodes(prev => prev.map(q => q.id === renameId ? { ...q, name: renameName.trim() } : q)); showToast('Renamed!') }
    setRenameId(null)
    setRenaming(false)
  }

  const handleToggleStatus = async (qr: QRRecord) => {
    const newStatus = qr.status === 'active' ? 'paused' : 'active'
    const { error } = await supabase.from('qr_codes').update({ status: newStatus }).eq('id', qr.id)
    if (error) {
      showToast('Failed to update status', 'error')
    } else {
      setQrCodes(prev => prev.map(q => q.id === qr.id ? { ...q, status: newStatus } : q))
      showToast(`QR code ${newStatus}`)
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const filtered = qrCodes.filter(qr => {
    const matchSearch = qr.name.toLowerCase().includes(search.toLowerCase()) ||
      qr.type.toLowerCase().includes(search.toLowerCase()) ||
      qr.content.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' ? true : filter === 'dynamic' ? qr.is_dynamic : !qr.is_dynamic
    return matchSearch && matchFilter
  })

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-fade-in ${
          toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-500 text-white'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">My QR Codes</h1>
          <p className="text-sm text-gray-400 mt-1">{qrCodes.length} QR code{qrCodes.length !== 1 ? 's' : ''} saved</p>
        </div>
        <Link href="/qr-code-generator" className="btn-primary gap-2 self-start sm:self-auto">
          <Plus size={16} /> New QR Code
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, type, or content…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 transition-all"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            {(['all', 'dynamic', 'static'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2.5 text-sm font-medium rounded-xl transition-all capitalize ${
                  filter === f ? 'bg-brand-600 text-white shadow-brand' : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200'
                }`}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex bg-gray-100 rounded-xl p-1 gap-0.5 self-start sm:self-auto">
            {(['list', 'grid'] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  view === v ? 'bg-white shadow-soft text-gray-900' : 'text-gray-500'
                }`}>
                {v === 'list' ? '☰ List' : '⊞ Grid'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft divide-y divide-gray-50">
          {[1,2,3,4].map(i => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <div className="w-10 h-10 bg-gray-50 rounded-xl animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 bg-gray-50 rounded-full w-1/4 animate-pulse" />
                <div className="h-2.5 bg-gray-50 rounded-full w-1/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-16 text-center">
          <QrCode size={40} className="text-gray-200 mx-auto mb-4" />
          {qrCodes.length === 0 ? (
            <>
              <p className="text-gray-500 font-medium mb-1">No QR codes saved yet</p>
              <p className="text-sm text-gray-400 mb-5">Create a QR code and click "Save to my account"</p>
              <Link href="/qr-code-generator" className="btn-primary gap-2 inline-flex">
                <Plus size={15} /> Create QR Code
              </Link>
            </>
          ) : (
            <p className="text-gray-500">No results for "{search}"</p>
          )}
        </div>
      ) : view === 'list' ? (

        /* ── LIST VIEW ── */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-soft overflow-hidden">
          <div className="hidden md:grid grid-cols-[2fr_1fr_80px_100px_auto] gap-4 px-6 py-3 border-b border-gray-50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <span>QR Code</span><span>Type</span><span>Scans</span><span>Saved</span><span>Actions</span>
          </div>
          <div className="divide-y divide-gray-50">
            {filtered.map(qr => (
              <div key={qr.id} className="flex md:grid md:grid-cols-[2fr_1fr_80px_100px_auto] gap-4 items-center px-6 py-4 hover:bg-gray-50/50 transition-colors">

                {/* Name + badges */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-xl flex-shrink-0 overflow-hidden border border-gray-100">
                    <QRCard
                      content={qr.is_dynamic ? `${origin}/r/${qr.id}` : qr.content}
                      color={qr.color}
                      styleConfig={qr.style_config}
                      size={48}
                      showDownload={false}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900 truncate">{qr.name}</p>
                      {qr.is_dynamic && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-50 text-purple-600 text-[10px] font-semibold rounded-full border border-purple-100 flex-shrink-0">
                          <Zap size={8} /> Dynamic
                        </span>
                      )}
                      {qr.status === 'paused' && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-400 text-[10px] font-semibold rounded-full flex-shrink-0">Paused</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 truncate mt-0.5 max-w-[260px]">
                      {qr.is_dynamic ? `${origin}/r/${qr.id}` : qr.content}
                    </p>
                  </div>
                </div>

                {/* Type */}
                <div className="hidden md:block">
                  <span className="text-xs font-medium text-gray-600 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">{qr.type}</span>
                </div>

                {/* Scans */}
                <div className="hidden md:flex items-center gap-1.5">
                  <BarChart3 size={13} className="text-gray-300" />
                  <span className="text-sm font-semibold text-gray-900">{(qr.scans || 0).toLocaleString()}</span>
                </div>

                {/* Date */}
                <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-400">
                  <Clock size={11} /> {timeAgo(qr.created_at)}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0 ml-auto md:ml-0">
                  {/* Edit button — always visible */}
                  <Link
                    href={`/dashboard/qr/${qr.id}`}
                    className="p-1.5 rounded-lg hover:bg-brand-50 text-gray-400 hover:text-brand-600 transition-colors"
                    title="View & edit"
                  >
                    <Pencil size={14} />
                  </Link>

                  {/* Analytics for dynamic */}
                  {qr.is_dynamic && (
                    <Link href="/dashboard/analytics" className="p-1.5 rounded-lg hover:bg-brand-50 text-gray-400 hover:text-brand-600 transition-colors" title="Analytics">
                      <BarChart3 size={14} />
                    </Link>
                  )}

                  {/* More menu */}
                  <div className="relative">
                    <button onClick={() => setMenuOpen(menuOpen === qr.id ? null : qr.id)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                      <MoreVertical size={14} />
                    </button>
                    {menuOpen === qr.id && (
                      <div className="absolute right-0 top-8 bg-white border border-gray-100 rounded-xl shadow-medium z-20 w-48 py-1">
                        <button
                          onClick={() => { setRenameId(qr.id); setRenameName(qr.name); setMenuOpen(null) }}
                          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          <Pencil size={13} /> Rename
                        </button>
                        <Link
                          href={`/dashboard/qr/${qr.id}`}
                          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          <Eye size={13} /> View details
                        </Link>
                        {qr.is_dynamic && (
                          <button
                            onClick={() => handleToggleStatus(qr)}
                            className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            {qr.status === 'active' ? <EyeOff size={13} /> : <Eye size={13} />}
                            {qr.status === 'active' ? 'Pause QR' : 'Activate QR'}
                          </button>
                        )}
                        {qr.is_dynamic && (
                          <button
                            onClick={() => copyToClipboard(`${origin}/r/${qr.id}`, qr.id)}
                            className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <Copy size={13} /> {copiedId === qr.id ? 'Copied!' : 'Copy tracking URL'}
                          </button>
                        )}
                        <div className="h-px bg-gray-100 my-1" />
                        <button
                          onClick={() => { setDeleteId(qr.id); setMenuOpen(null) }}
                          className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50">
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      ) : (
        /* ── GRID VIEW ── */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(qr => (
            <div key={qr.id} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4 flex flex-col gap-3 hover:shadow-medium transition-all">
              <QRCard
                content={qr.is_dynamic ? `${origin}/r/${qr.id}` : qr.content}
                color={qr.color}
                styleConfig={qr.style_config}
                size={140}
                showDownload={true}
                qrName={qr.name}
              />
              <div>
                <p className="text-sm font-semibold text-gray-900 truncate">{qr.name}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{qr.type}</p>
                <p className="text-xs text-gray-400 mt-0.5">{qr.scans || 0} scans</p>
              </div>
              {qr.is_dynamic && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-50 text-purple-600 text-[10px] font-semibold rounded-full border border-purple-100 self-start">
                  <Zap size={8} /> Dynamic
                </span>
              )}
              <div className="flex gap-1.5 mt-auto">
                <Link
                  href={`/dashboard/qr/${qr.id}`}
                  className="flex-1 py-1.5 text-xs font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors flex items-center justify-center gap-1">
                  <Pencil size={11} /> Edit
                </Link>
                <button
                  onClick={() => setDeleteId(qr.id)}
                  className="py-1.5 px-2.5 text-xs font-medium text-red-400 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Click outside to close menu */}
      {menuOpen && <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />}

      {/* ── RENAME MODAL ── */}
      {renameId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <h3 className="font-display font-semibold text-gray-900 mb-4">Rename QR Code</h3>
            <input
              type="text"
              value={renameName}
              onChange={e => setRenameName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleRename()}
              className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-400 mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button onClick={() => setRenameId(null)} className="flex-1 btn-secondary justify-center py-2.5">Cancel</button>
              <button onClick={handleRename} disabled={renaming || !renameName.trim()} className="flex-1 btn-primary justify-center py-2.5 disabled:opacity-50">
                {renaming ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE MODAL ── */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Trash2 size={20} className="text-red-500" />
            </div>
            <h3 className="font-display font-semibold text-gray-900 text-center mb-2">Delete QR Code?</h3>
            <p className="text-sm text-gray-500 text-center mb-6">This cannot be undone. All scan data will be lost.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 btn-secondary justify-center py-2.5">Cancel</button>
              <button onClick={handleDelete} disabled={deleting}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-medium text-sm rounded-xl transition-colors">
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
