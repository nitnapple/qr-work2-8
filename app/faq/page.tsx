import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import FAQSection from '@/components/marketing/FAQSection'
import CTASection from '@/components/marketing/CTASection'

export const metadata: Metadata = {
  title: 'FAQ — QR Code Generator Questions Answered',
  description:
    'Frequently asked questions about QR Maker. Learn about static vs dynamic QR codes, pricing, exports, analytics, logo upload, scan reliability, and more.',
  alternates: { canonical: 'https://qr-maker.dev/faq' },
}

export default function FAQPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        <div className="bg-white border-b border-gray-100 py-12 text-center">
          <span className="chip mb-4">Help center</span>
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-3">
            Frequently asked questions
          </h1>
          <p className="text-gray-500 text-base">
            Can't find an answer?{' '}
            <a href="/contact" className="text-brand-600 hover:underline">Contact support</a>.
          </p>
        </div>
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
