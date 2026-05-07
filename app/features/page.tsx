import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import CTASection from '@/components/marketing/CTASection'

export const metadata: Metadata = {
  title: 'QR Maker Features — Advanced QR Customization',
  description:
    'Full feature list for QR Maker. Custom dot styles, gradients, logo embedding, scan safety, dynamic QR, analytics, frame/CTA, 18 QR types, and more.',
  alternates: { canonical: 'https://qr-maker.dev/features' },
}

const FEATURE_GROUPS = [
  {
    title: 'QR customization',
    description: 'The deepest visual control in any free QR generator.',
    icon: '🎨',
    color: 'border-indigo-100',
    items: [
      '6 dot/module styles — square, rounded, dots, classy, soft, pill',
      '3 corner square styles — square, rounded, dot',
      '2 corner dot styles — square, dot',
      'Solid foreground and background color',
      'Gradient colors with direction control',
      '10 one-click style presets',
      'Logo upload with smart safe-zone detection',
      'Logo size slider (15–45%)',
      'Frame and call-to-action text overlay',
      '12 CTA presets (Scan Me, Order Now, View Menu…)',
      'Frame color and text color control',
      'Margin / quiet zone adjustment',
      'Error correction level (L / M / Q / H)',
    ],
  },
  {
    title: 'QR content types',
    description: '18 supported types covering every business use case.',
    icon: '📋',
    color: 'border-sky-100',
    items: [
      'URL — link to any website or landing page',
      'Wi-Fi — connect guests without a password',
      'Contact (vCard) — digital business card',
      'Email — pre-compose a message',
      'SMS — pre-filled text message',
      'Phone — one-tap calling',
      'WhatsApp — open a chat with pre-filled message',
      'Location — open Google Maps at any address',
      'Event — calendar invite (iCal)',
      'PDF — link to any document',
      'Payment — Stripe, PayPal, Venmo, Cash App',
      'Restaurant menu — any menu platform',
      'App download — App Store or Play Store',
      'Social profile — Instagram, TikTok, LinkedIn, X',
      'YouTube — link to video or channel',
      'Coupon / promo code',
      'Review request — Google, Yelp, Trustpilot',
      'Text — plain text message',
    ],
  },
  {
    title: 'Scan safety',
    description: 'QR Maker checks your design before you download.',
    icon: '🛡',
    color: 'border-emerald-100',
    items: [
      'Real WCAG contrast ratio calculation',
      'Logo size warning (>35% flags as warning, >45% as error)',
      'Quiet zone integrity check',
      'Scan safety badge in the live preview',
      'Warning when H error correction needed',
      'Color combination guidance',
    ],
  },
  {
    title: 'Dynamic QR (Pro)',
    description: 'Edit destination after printing. Track every scan.',
    icon: '⚡',
    color: 'border-amber-100',
    items: [
      'Editable destination URL — no reprinting required',
      'Scheduled activation and expiration',
      'Password protection',
      'Campaign tags and UTM tracking',
      'Duplicate and reuse QR codes',
      'Bulk editing',
      'A/B test destinations',
    ],
  },
  {
    title: 'Analytics (Pro)',
    description: 'Know who scans, when, and where.',
    icon: '📊',
    color: 'border-purple-100',
    items: [
      'Total scans and unique scans',
      'Daily and weekly trend charts',
      'Device type breakdown (iOS, Android, Desktop)',
      'Browser and OS breakdown',
      'Country and US state / city level data',
      'Time-of-day heatmap',
      'Campaign performance',
      'CSV export',
    ],
  },
  {
    title: 'Export & download',
    description: 'Multiple formats for every use case.',
    icon: '📥',
    color: 'border-rose-100',
    items: [
      'PNG download (free)',
      'SVG download (free)',
      'Copy to clipboard (free)',
      'High-resolution PNG up to 4000px (Pro)',
      'Transparent PNG (Pro)',
      'PDF (Pro)',
      'Print-ready export with DPI guidance (Pro)',
      'Batch ZIP export',
    ],
  },
]

export default function FeaturesPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        <section className="bg-white border-b border-gray-100 py-12 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <span className="chip mb-5">Features</span>
            <h1 className="font-display text-4xl font-bold text-gray-900 mb-4">
              Every feature you need, nothing you don&apos;t
            </h1>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-8">
              QR Maker is the most capable free QR generator for US businesses — with deep customization, scan safety, and powerful analytics for Pro users.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/qr-code-generator" className="btn-primary gap-2 text-base px-6 py-3">
                Try it free →
              </Link>
              <Link href="/pricing" className="btn-secondary gap-2 text-base px-6 py-3">
                See pricing
              </Link>
            </div>
          </div>
        </section>

        {/* Summary stats */}
        <section className="py-10 bg-gray-50 border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { n: '18', label: 'QR code types' },
                { n: '6',  label: 'Dot styles' },
                { n: '10', label: 'Style presets' },
                { n: '∞',  label: 'Free static codes' },
              ].map(({ n, label }) => (
                <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 text-center">
                  <p className="font-display text-3xl font-bold text-brand-600">{n}</p>
                  <p className="text-xs text-gray-500 mt-1 font-medium">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature groups */}
        <section className="py-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
            {FEATURE_GROUPS.map(({ title, description, icon, color, items }) => (
              <div key={title} className={`rounded-2xl border ${color} bg-white shadow-soft overflow-hidden`}>
                <div className="px-6 py-5 border-b border-gray-50 flex items-start gap-4">
                  <div className="text-2xl">{icon}</div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-gray-900">{title}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">{description}</p>
                  </div>
                </div>
                <div className="px-6 py-5">
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    {items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-400 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        <CTASection />
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
