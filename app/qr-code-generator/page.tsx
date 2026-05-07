import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import QRGenerator from '@/components/qr/QRGenerator'
import { Suspense } from 'react'
import { QR_TYPES } from '@/lib/constants'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Free QR Code Generator — Create Custom QR Codes Instantly',
  description:
    'Free online QR code generator. Create QR codes for URLs, Wi-Fi, vCards, email, SMS, WhatsApp, location, events, PDFs, payments, and more. Custom dot styles, colors, logos, gradients, and analytics.',
  alternates: { canonical: 'https://qr-maker.dev/qr-code-generator' },
  openGraph: {
    title: 'Free QR Code Generator — QR Maker',
    description: 'Create custom QR codes in seconds. 18+ types, custom dot styles, gradients, logos, and scan analytics.',
    url: 'https://qr-maker.dev/qr-code-generator',
  },
}

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://qr-maker.dev' },
    { '@type': 'ListItem', position: 2, name: 'QR Code Generator', item: 'https://qr-maker.dev/qr-code-generator' },
  ],
}

const CATEGORIES = [
  { key: 'basic',    label: 'Basic',    types: QR_TYPES.filter(t => t.category === 'basic') },
  { key: 'advanced', label: 'Advanced', types: QR_TYPES.filter(t => t.category === 'advanced') },
  { key: 'social',   label: 'Social',   types: QR_TYPES.filter(t => t.category === 'social') },
]

export default function QRGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header />
      <main className="min-h-screen bg-gray-50 pb-24 md:pb-8">

        {/* Hero header */}
        <div className="bg-white border-b border-gray-100 py-8 md:py-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <nav className="text-xs text-gray-400 mb-4 flex items-center gap-1.5">
              <Link href="/" className="hover:text-gray-600 transition-colors">Home</Link>
              <span>/</span>
              <span className="text-gray-700 font-medium">QR Code Generator</span>
            </nav>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                  Free QR code generator
                </h1>
                <p className="text-gray-500 text-base max-w-xl">
                  24 QR types · Custom dot styles · Gradients · Logo upload · Scan safety · Free forever
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['URL', 'Wi-Fi', 'Contact', 'Menu', 'Payment'].map((t) => (
                  <span key={t} className="px-3 py-1.5 bg-brand-50 text-brand-700 text-xs font-medium rounded-full border border-brand-100">
                    {t}
                  </span>
                ))}
                <span className="px-3 py-1.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-full">+19 more</span>
              </div>
            </div>
          </div>
        </div>

        {/* Generator */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <Suspense fallback={<div className="h-96 flex items-center justify-center"><div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>}>
            <QRGenerator />
          </Suspense>
        </div>

        {/* QR type directory */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 border-t border-gray-200">
          <h2 className="font-display text-xl font-bold text-gray-900 mb-6">All QR code types</h2>
          <div className="space-y-6">
            {CATEGORIES.map(({ key, label, types }) => (
              <div key={key}>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{label}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                  {types.map(({ type, label: typeLabel, icon, description, seoSlug }) => (
                    seoSlug ? (
                      <Link
                        key={type}
                        href={`/qr-code-generator/${seoSlug}`}
                        className="flex items-center gap-2.5 p-3 bg-white rounded-xl border border-gray-100 hover:border-brand-200 hover:shadow-soft transition-all group"
                      >
                        <span className="text-lg flex-shrink-0">{icon}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-700 group-hover:text-brand-600 transition-colors truncate">{typeLabel}</p>
                          <p className="text-[10px] text-gray-400 truncate hidden sm:block">{description}</p>
                        </div>
                      </Link>
                    ) : (
                      <div
                        key={type}
                        className="flex items-center gap-2.5 p-3 bg-white rounded-xl border border-gray-100"
                      >
                        <span className="text-lg flex-shrink-0">{icon}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-700 truncate">{typeLabel}</p>
                          <p className="text-[10px] text-gray-400 truncate hidden sm:block">{description}</p>
                        </div>
                      </div>
                    )
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SEO content */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose-qr">
          <h2>The most powerful free QR code generator</h2>
          <p>
            QR Maker is the only free QR code generator that gives you complete control over every
            visual element — dot style, corner shape, gradient colors, logo embedding, frame
            call-to-action text — without requiring an account or a credit card.
          </p>
          <h3>Visual customization that competitors charge for</h3>
          <p>
            Most QR generators give you two color swatches and a "done" button. QR Maker gives you
            six dot styles (square, rounded, dots, classy, soft, pill), three corner styles, full
            gradient color support with rotation control, logo upload with intelligent safe-zone
            detection, 10 style presets, and a live frame/CTA system — all available on the free plan.
          </p>
          <h3>How to create a QR code</h3>
          <ul>
            <li><strong>Step 1:</strong> Choose a QR type from the Content tab — URL, Wi-Fi, contact card, or any of 18 options.</li>
            <li><strong>Step 2:</strong> Enter your content. The preview updates live as you type.</li>
            <li><strong>Step 3:</strong> Switch to the Style tab. Apply a preset or customize colors, dot style, corners, and frame.</li>
            <li><strong>Step 4:</strong> Check the scan safety badge. Green means it&apos;s ready.</li>
            <li><strong>Step 5:</strong> Download as PNG or SVG.</li>
          </ul>
        </div>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
