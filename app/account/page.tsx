import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import { Zap, BarChart3, Pen, Users } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Create your free account',
  description: 'Sign up for QR Maker free. Save your QR code library, unlock analytics, and manage dynamic QR codes.',
  robots: { index: false, follow: false },
}

const BENEFITS = [
  { icon: Pen, text: 'Save your QR code library forever' },
  { icon: BarChart3, text: 'Track scans with real-time analytics' },
  { icon: Zap, text: 'Edit dynamic QR destinations anytime' },
  { icon: Users, text: 'Collaborate with your team' },
]

export default function AccountPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-16">
          <div className="flex flex-col lg:flex-row gap-10 items-start">

            {/* Left: benefits */}
            <div className="lg:flex-1">
              <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl text-gray-900 mb-8">
                <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center">
                  <Zap size={18} className="text-white" fill="white" />
                </div>
                QR Maker
              </Link>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                Create your free account
              </h1>
              <p className="text-gray-500 leading-relaxed mb-8">
                Free for everyone. Sign up and start creating QR codes.
              </p>
              <div className="space-y-4">
                {BENEFITS.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-brand-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon size={15} className="text-brand-600" />
                    </div>
                    <span className="text-sm text-gray-700">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: form */}
            <div className="w-full lg:w-[420px]">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-7">
                <h2 className="font-display font-semibold text-gray-900 text-xl mb-6">Get started free</h2>

                {/* Social auth */}
                <button className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors mb-4 shadow-soft">
                  <svg width="18" height="18" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>

                <div className="relative flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-gray-100" />
                  <span className="text-xs text-gray-400 font-medium">or sign up with email</span>
                  <div className="flex-1 h-px bg-gray-100" />
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="email" className="label-base">Email address</label>
                    <input id="email" type="email" placeholder="you@company.com" className="input-base" autoComplete="email" />
                  </div>
                  <div>
                    <label htmlFor="password" className="label-base">Password</label>
                    <input id="password" type="password" placeholder="At least 8 characters" className="input-base" autoComplete="new-password" />
                  </div>
                  <button className="btn-primary w-full justify-center py-3 text-base">
                    Create free account
                  </button>
                </div>

                <p className="text-xs text-gray-400 mt-4 text-center leading-relaxed">
                  By signing up you agree to our{' '}
                  <Link href="/terms" className="text-brand-600 hover:underline">Terms of Service</Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-brand-600 hover:underline">Privacy Policy</Link>.
                </p>

                <div className="border-t border-gray-100 mt-5 pt-4 text-center">
                  <p className="text-sm text-gray-500">
                    Already have an account?{' '}
                    <Link href="/login" className="text-brand-600 font-medium hover:underline">Log in</Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
