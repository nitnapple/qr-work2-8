'use client'
import { useEffect, useState } from 'react'
import { createBrowserClient } from '@/lib/supabase'
import { User, Mail, Lock, Bell, Trash2, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react'
import Image from 'next/image'

export default function SettingsPage() {
  const supabase = createBrowserClient()
  const [userData, setUserData] = useState<{ name: string; email: string; avatar?: string }>({ name: '', email: '' })
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [notifScans, setNotifScans] = useState(true)
  const [notifProduct, setNotifProduct] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleteInput, setDeleteInput] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const n = data.user.user_metadata?.full_name || ''
        setUserData({
          name: n,
          email: data.user.email || '',
          avatar: data.user.user_metadata?.avatar_url,
        })
        setName(n)
      }
    })
  }, [])

  const handleSaveProfile = async () => {
    setSaving(true)
    setError('')
    const { error } = await supabase.auth.updateUser({ data: { full_name: name } })
    if (error) setError(error.message)
    else setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleChangePassword = async () => {
    if (newPassword.length < 8) { setError('Password must be at least 8 characters.'); return }
    setPasswordSaving(true)
    setError('')
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) setError(error.message)
    else { setPasswordSaved(true); setNewPassword('') }
    setPasswordSaving(false)
    setTimeout(() => setPasswordSaved(false), 3000)
  }

  const avatarLetter = (name || userData.email)[0]?.toUpperCase() || 'U'

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
        <h2 className="font-display font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <User size={16} className="text-gray-400" /> Profile
        </h2>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-50">
          {userData.avatar ? (
            <Image src={userData.avatar} alt={name} width={56} height={56} className="rounded-2xl" />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xl">
              {avatarLetter}
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 text-sm">{userData.name || 'Your name'}</p>
            <p className="text-xs text-gray-400 mt-0.5">{userData.email}</p>
            <p className="text-xs text-gray-400 mt-1">Profile photo synced from Google</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label-base">Full name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="input-base"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="label-base">Email address</label>
            <input
              type="email"
              value={userData.email}
              disabled
              className="input-base opacity-60 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1.5">Email cannot be changed here. Contact support if needed.</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600">
              <AlertCircle size={13} /> {error}
            </div>
          )}

          <button
            onClick={handleSaveProfile}
            disabled={saving || name === userData.name}
            className="btn-primary gap-2 disabled:opacity-50"
          >
            {saved ? <><CheckCircle size={15} /> Saved!</> : saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>

      {/* Password */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
        <h2 className="font-display font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Lock size={16} className="text-gray-400" /> Password
        </h2>
        <div className="space-y-4">
          <div>
            <label className="label-base">New password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="input-base pr-10"
                placeholder="Min. 8 characters"
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <button
            onClick={handleChangePassword}
            disabled={passwordSaving || newPassword.length < 8}
            className="btn-secondary gap-2 disabled:opacity-50"
          >
            {passwordSaved ? <><CheckCircle size={15} className="text-emerald-600" /> Password updated!</> : passwordSaving ? 'Updating…' : 'Update password'}
          </button>
          <p className="text-xs text-gray-400">If you signed in with Google, you may not have a password set.</p>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
        <h2 className="font-display font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Bell size={16} className="text-gray-400" /> Notifications
        </h2>
        <div className="space-y-4">
          {[
            { label: 'Scan milestone alerts', description: 'Get notified when a QR code hits 100, 500, 1k scans', value: notifScans, set: setNotifScans },
            { label: 'Product updates', description: 'New features, improvements, and release notes', value: notifProduct, set: setNotifProduct },
          ].map(({ label, description, value, set }) => (
            <div key={label} className="flex items-start justify-between gap-4 py-3 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-sm font-medium text-gray-800">{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{description}</p>
              </div>
              <button
                onClick={() => set(!value)}
                className={`relative w-10 h-5.5 rounded-full transition-colors flex-shrink-0 mt-0.5 ${value ? 'bg-brand-600' : 'bg-gray-200'}`}
                style={{ height: 22, width: 40 }}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Plan */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
        <h2 className="font-display font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Mail size={16} className="text-gray-400" /> Plan
        </h2>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
          <div>
            <p className="text-sm font-semibold text-gray-900">Free plan</p>
            <p className="text-xs text-gray-400 mt-0.5">Static QR codes · 5 downloads/day</p>
          </div>
          <a href="/pricing" className="btn-primary py-2 px-4 text-xs gap-1.5">
            Upgrade
          </a>
        </div>
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-2xl border border-red-100 shadow-soft p-6">
        <h2 className="font-display font-semibold text-red-600 mb-4 flex items-center gap-2">
          <Trash2 size={16} /> Danger zone
        </h2>
        {!deleteConfirm ? (
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-800">Delete account</p>
              <p className="text-xs text-gray-400 mt-0.5">Permanently delete your account and all QR codes. This cannot be undone.</p>
            </div>
            <button onClick={() => setDeleteConfirm(true)} className="px-4 py-2 text-sm text-red-500 border border-red-200 rounded-xl hover:bg-red-50 transition-colors flex-shrink-0 font-medium">
              Delete
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-700">Type <strong>DELETE</strong> to confirm:</p>
            <input
              type="text"
              value={deleteInput}
              onChange={e => setDeleteInput(e.target.value)}
              placeholder="DELETE"
              className="input-base border-red-200 focus:ring-red-100 focus:border-red-400"
            />
            <div className="flex gap-3">
              <button onClick={() => { setDeleteConfirm(false); setDeleteInput('') }} className="btn-secondary flex-1 justify-center py-2.5">
                Cancel
              </button>
              <button
                disabled={deleteInput !== 'DELETE'}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white font-medium text-sm rounded-xl transition-colors"
              >
                Delete my account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
