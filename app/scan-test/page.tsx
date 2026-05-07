import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import CTASection from '@/components/marketing/CTASection'

export const metadata: Metadata = {
  title: 'QR Code Scan Tester — Verify Before You Print',
  description:
    'Test your QR code before printing. Upload any QR code image to verify it scans correctly on all devices. Free scan reliability checker.',
  alternates: { canonical: 'https://qr-maker.dev/scan-test' },
}

export default function ScanTestPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        <div className="bg-white border-b border-gray-100 py-12 text-center">
          <span className="chip mb-4">Scan tester</span>
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-4">
            Test your QR code before printing
          </h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Upload any QR code image and we'll verify it decodes correctly and meets scan-reliability standards.
          </p>
        </div>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-8 text-center mb-8">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-12 mb-6 hover:border-brand-300 transition-colors cursor-pointer">
              <div className="text-5xl mb-4">📷</div>
              <p className="font-medium text-gray-700 mb-1">Drop a QR code image here</p>
              <p className="text-sm text-gray-400 mb-4">PNG, SVG, or JPG — up to 10MB</p>
              <button className="btn-primary">Select file</button>
            </div>
            <p className="text-sm text-gray-400">
              Or scan a QR code directly with your phone camera — if it opens the link, it's working.
            </p>
          </div>

          {/* Scan guidelines */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-soft p-6 mb-6">
            <h2 className="font-display font-semibold text-gray-900 mb-4">Scan reliability checklist</h2>
            <div className="space-y-3">
              {[
                ['✅', 'Minimum size: 1.5 inches (3.8 cm) for print'],
                ['✅', 'High contrast: dark code on light background'],
                ['✅', 'Quiet zone: clear margin around the code'],
                ['✅', 'Error correction: M or H level recommended'],
                ['✅', 'Logo size: no more than 30% of code area'],
                ['✅', 'No overlapping background patterns'],
              ].map(([icon, text]) => (
                <div key={text} className="flex items-center gap-3 text-sm text-gray-700">
                  <span>{icon}</span>
                  {text}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-brand-50 border border-brand-100 rounded-2xl p-5 text-center">
            <p className="text-sm text-brand-700 mb-3 font-medium">
              QR Maker automatically checks scan reliability during QR creation — no upload needed.
            </p>
            <Link href="/qr-code-generator" className="btn-primary">
              Create a reliable QR code
            </Link>
          </div>
        </div>

        <CTASection />
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
