import { Suspense } from 'react'
import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import Hero from '@/components/marketing/Hero'
import Features from '@/components/marketing/Features'
import PricingSection from '@/components/marketing/PricingSection'
import FAQSection from '@/components/marketing/FAQSection'
import CTASection from '@/components/marketing/CTASection'
import QRGenerator from '@/components/qr/QRGenerator'

export const metadata: Metadata = {
  title: 'QR Maker — Free QR Code Generator for Everyone',
  description:
    'Create beautiful, scannable QR codes in seconds. Free QR code generator with custom colors, dot styles, logos, and analytics. Dynamic QR codes for restaurants, real estate, events, and marketing.',
  alternates: { canonical: 'https://qr-maker.dev' },
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />

        {/* Inline generator on homepage */}
        <section className="py-16 bg-gray-50" id="generator">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                Create your QR code — free, no account needed
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto">
                Choose a type, enter your content, and customize the style. Download instantly.
              </p>
            </div>
            <Suspense fallback={<div className="h-[600px] flex items-center justify-center text-gray-400 animate-pulse bg-white rounded-2xl border border-gray-100 shadow-soft">Loading generator...</div>}>
              <QRGenerator />
            </Suspense>
          </div>
        </section>

        <Features />
        <PricingSection />
        <FAQSection limit={5} />
        <CTASection />

        {/* SEO rich content */}
        <section className="py-16 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 prose-qr">
            <h2>The best free QR code generator for everyone</h2>
            <p>
              QR Maker is a free, fast, and beautiful QR code generator for everyone.
              Whether you run a restaurant in Chicago, a real estate office in Dallas, or a marketing
              agency in New York, QR Maker gives you the tools to create professional QR codes that
              look great and scan reliably every time.
            </p>
            <h3>Advanced QR customization — simpler than ever</h3>
            <p>
              Most QR tools give you two colors and call it done. QR Maker gives you full control
              over dot styles (square, rounded, dots, classy), corner shapes, gradient colors, logo
              embedding with safe-zone detection, frame call-to-action text, and more — all while
              keeping the interface fast and beginner-friendly.
            </p>
            <h3>Static vs. dynamic QR codes — which do you need?</h3>
            <p>
              <strong>Static QR codes</strong> encode your content directly — permanent, free, and
              work forever. <strong>Dynamic QR codes</strong> use a short redirect so you can update
              the destination URL anytime without reprinting. They also unlock scan analytics
              including device types, US state breakdowns, and daily trends.
            </p>
            <h3>QR code best practices</h3>
            <ul>
              <li>Use at least 1.5 inches (3.8 cm) for printed QR codes</li>
              <li>Maintain strong contrast — dark foreground on light background</li>
              <li>Include a clear call to action near the code</li>
              <li>Always test scan before printing at scale</li>
              <li>Use dynamic QR codes for anything that might change</li>
              <li>Use H error correction level when adding a logo</li>
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
