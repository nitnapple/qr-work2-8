'use client'
import { useEffect, useState, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createBrowserClient } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'
import {
  LayoutDashboard, QrCode, BarChart3, Settings,
  LogOut, Menu, X, ChevronRight, Bell,
  Zap, Search, Tag, FolderOpen, Users,
  CreditCard, Command, Plus
} from 'lucide-react'

const NAV = [
  { href: '/dashboard',           label: 'Overview',    icon: LayoutDashboard, section: 'main' },
  { href: '/dashboard/qr-codes',  label: 'My QR Codes', icon: QrCode,          section: 'main' },
  { href: '/dashboard/analytics', label: 'Analytics',   icon: BarChart3,        section: 'main' },
  { href: '/dashboard/settings',  label: 'Settings',    icon: Settings,         section: 'config' },
]

// Command palette
function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const commands = [
    { label: 'Create new QR code', icon: Plus, action: () => router.push('/qr-code-generator') },
    { label: 'Go to Dashboard', icon: LayoutDashboard, action: () => router.push('/dashboard') },
    { label: 'My QR Codes', icon: QrCode, action: () => router.push('/dashboard/qr-codes') },
    { label: 'Analytics', icon: BarChart3, action: () => router.push('/dashboard/analytics') },
    { label: 'Settings', icon: Settings, action: () => router.push('/dashboard/settings') },

  ]

  const filtered = query
    ? commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()))
    : commands

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search commands, pages, QR codes…"
            className="flex-1 text-sm outline-none text-gray-800 placeholder-gray-400"
          />
          <kbd className="text-[10px] text-gray-400 border border-gray-200 rounded px-1.5 py-0.5">ESC</kbd>
        </div>
        <div className="py-2 max-h-72 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No results for "{query}"</p>
          ) : filtered.map(({ label, icon: Icon, action }) => (
            <button key={label} onClick={() => { action(); onClose() }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700 transition-colors text-left">
              <Icon size={15} className="text-gray-400" />
              {label}
            </button>
          ))}
        </div>
        <div className="px-4 py-2 border-t border-gray-50 flex items-center gap-3 text-[10px] text-gray-400">
          <span>↑↓ navigate</span><span>↵ select</span><span>ESC close</span>
        </div>
      </div>
    </div>
  )
}

// Notifications panel — real data
function NotificationsPanel({ onClose }: { onClose: () => void }) {
  const [notifs, setNotifs] = useState<{
    id: string; title: string; body?: string; type: string; read: boolean; created_at: string; qr_code_id?: string
  }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/notifications')
      .then(r => r.json())
      .then(d => { setNotifs(d.notifications || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const markAllRead = async () => {
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: 'all' }) })
    setNotifs(prev => prev.map(n => ({ ...n, read: true })))
  }

  const ICONS: Record<string, string> = {
    scan_milestone: '🎉', new_scan: '📍', qr_status: '🔄', system: '🔔', info: '💡'
  }

  return (
    <div className="absolute right-0 top-12 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
        <p className="text-sm font-semibold text-gray-900">Notifications</p>
        <div className="flex items-center gap-2">
          {notifs.some(n => !n.read) && (
            <button onClick={markAllRead} className="text-[11px] text-brand-600 font-medium hover:text-brand-700">Mark all read</button>
          )}
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400"><X size={14} /></button>
        </div>
      </div>
      <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifs.length === 0 ? (
          <div className="text-center py-8">
            <Bell size={24} className="text-gray-200 mx-auto mb-2" />
            <p className="text-xs text-gray-400">No notifications yet</p>
          </div>
        ) : notifs.map(n => (
          <div key={n.id} className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-brand-50/30' : ''}`}>
            <span className="text-lg flex-shrink-0 mt-0.5">{ICONS[n.type] || '🔔'}</span>
            <div className="flex-1 min-w-0">
              <p className={`text-xs leading-relaxed ${!n.read ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>{n.title}</p>
              {n.body && <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">{n.body}</p>}
              <p className="text-[10px] text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
            </div>
            {!n.read && <div className="w-2 h-2 bg-brand-500 rounded-full flex-shrink-0 mt-1.5" />}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    // Fetch unread count
    fetch('/api/notifications')
      .then(r => r.json())
      .then(d => {
        const unread = (d.notifications || []).filter((n: { read: boolean }) => !n.read).length
        setUnreadCount(unread)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(true) }
      if (e.key === 'Escape') { setCmdOpen(false); setNotifOpen(false) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleSignOut = useCallback(async () => {
    const supabase = createBrowserClient()
    await supabase.auth.signOut()
    router.replace('/')
  }, [router])

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const avatarUrl = user?.user_metadata?.avatar_url
  const avatarLetter = displayName[0]?.toUpperCase() || 'U'
  const currentPage = NAV.find(n => n.href === pathname)?.label || ''

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-5 px-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-lg text-gray-900 mb-6 px-2">
        <Image src="/logo.png" alt="QR Maker" width={32} height={32} className="rounded-xl" />
        QR Maker
      </Link>

      {/* Search / Command */}
      <button
        onClick={() => { setCmdOpen(true); setSidebarOpen(false) }}
        className="flex items-center gap-2.5 w-full px-3 py-2.5 mb-5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-400 hover:border-brand-300 hover:bg-brand-50/40 transition-all group"
      >
        <Search size={14} />
        <span className="flex-1 text-left text-xs">Search…</span>
        <kbd className="text-[10px] border border-gray-200 group-hover:border-brand-200 rounded px-1.5 py-0.5 bg-white">⌘K</kbd>
      </button>

      {/* Create QR button */}
      <Link href="/qr-code-generator" onClick={() => setSidebarOpen(false)}
        className="btn-primary justify-center py-2.5 mb-5 text-sm gap-2">
        <Plus size={15} /> New QR Code
      </Link>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">Menu</p>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active ? 'bg-brand-600 text-white shadow-brand' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}>
              <Icon size={16} />
              {label}
              {active && <ChevronRight size={13} className="ml-auto opacity-50" />}
            </Link>
          )
        })}
      </nav>


      {/* User */}
      <div className="border-t border-gray-100 pt-4">
        <div className="flex items-center gap-3 px-2 mb-3">
          {avatarUrl ? (
            <Image src={avatarUrl} alt={displayName} width={36} height={36} className="rounded-full flex-shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm flex-shrink-0">
              {avatarLetter}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{displayName}</p>
          </div>
        </div>
        <button onClick={handleSignOut}
          className="flex items-center gap-2 text-xs text-gray-400 hover:text-red-500 transition-colors w-full px-2 py-1.5">
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f5f6fa] flex">
      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} />}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 bg-white border-r border-gray-100 sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-xl overflow-y-auto">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100">
              <X size={18} className="text-gray-500" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-sm border-b border-gray-100 px-4 sm:px-6 py-3.5 flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-gray-100">
            <Menu size={20} className="text-gray-600" />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm flex-1 min-w-0">
            <span className="text-gray-400 hidden sm:inline">Dashboard</span>
            {currentPage && currentPage !== 'Overview' && (
              <><ChevronRight size={14} className="text-gray-300 hidden sm:inline" />
              <span className="text-gray-900 font-semibold truncate">{currentPage}</span></>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Cmd+K */}
            <button onClick={() => setCmdOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-400 hover:border-brand-300 transition-all">
              <Command size={12} /> <span>⌘K</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <Bell size={18} className="text-gray-500" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && <NotificationsPanel onClose={() => setNotifOpen(false)} />}
            </div>

            <Link href="/qr-code-generator"
              className="btn-primary py-2 px-4 text-xs gap-1.5 hidden sm:inline-flex">
              <Plus size={13} /> Create QR
            </Link>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8">
          {children}
        </main>
      </div>
    </div>
  )
}
