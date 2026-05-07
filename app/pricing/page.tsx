import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import Link from 'next/link'
import { Check } from 'lucide-react'

export const metadata: Metadata = {
  title: 'QR Maker — Free for Everyone',
  description: 'QR Maker is completely free. Sign up and create up to 5 dynamic QR codes with analytics.',
  alternates: { canonical: 'https://qr-maker.dev/pricing' },
}

export default function FreePage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        <section className="py-16 md:py-24 bg-gray-50">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <span className="chip mb-4">Pricing</span>
            <h1 className="section-title mb-4">Free for everyone</h1>
            <p className="section-subtitle mb-10">
              No credit card. No paid tiers. Just sign up and start creating QR codes.
            </p>

            <div className="bg-white rounded-2xl border-2 border-brand-600 shadow-brand p-8 text-left max-w-md mx-auto">
              <div className="mb-6 text-center">
                <span className="text-5xl font-display font-bold text-gray-900">Free</span>
                <p className="text-gray-500 mt-2 text-sm">Always. No limits on the basics.</p>
              </div>

              <ul className="space-y-3 mb-8">
                {[
                  '5 dynamic QR codes',
                  'Real-time scan analytics',
                  'PNG & SVG download',
                  'Color & style customization',
                  'All QR code types',
                  'Logo upload',
                  'Edit destination anytime',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Check size={11} className="text-emerald-600 stroke-[2.5]" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <Link href="/signup" className="btn-primary justify-center py-3 w-full block text-center">
                Create free account
              </Link>
              <p className="text-center text-xs text-gray-400 mt-3">No credit card required</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
