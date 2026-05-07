import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: 'Terms of Service — QR Maker',
  description: 'QR Maker terms of service. Read the rules governing your use of the QR Maker platform.',
  alternates: { canonical: 'https://qr-maker.dev/terms' },
}

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-12 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Terms of Service</h1>
          <p className="text-gray-400 text-sm mb-10">Last updated: June 15, 2024</p>
          <div className="prose-qr">
            <p>
              By using QR Maker you agree to these Terms of Service. Please read them carefully.
              If you do not agree, do not use the platform.
            </p>
            <h2>Use of the platform</h2>
            <p>
              QR Maker provides a QR code generation and management platform. You may use it for lawful purposes
              only. You may not use QR Maker to generate QR codes that link to illegal content, phishing sites,
              malware, or any content that violates applicable US law.
            </p>
            <h2>Free service</h2>
            <p>
              Free plan features are provided as-is with no uptime guarantee. Paid plan subscribers receive
              access to dynamic QR codes, scan analytics, and other Pro features as described on the pricing page.
              Subscriptions renew automatically unless cancelled.
            </p>
            <h2>Cancellation and refunds</h2>
            <p>
              You may cancel your subscription at any time. Cancellation takes effect at the end of the current
              continued use of the service.
            </p>
            <h2>Dynamic QR codes and link responsibility</h2>
            <p>
              You are solely responsible for the content linked through your QR codes. QR Maker is not responsible
              for the destination URLs you configure. Misuse of dynamic redirects may result in account termination.
            </p>
            <h2>Intellectual property</h2>
            <p>
              QR codes you generate are yours. The QR Maker platform, design, code, and brand are owned by
              QR Maker and protected by copyright law. You may not copy or resell the platform itself.
            </p>
            <h2>Limitation of liability</h2>
            <p>
              To the maximum extent permitted by law, QR Maker is not liable for indirect, incidental, or
              consequential damages arising from your use of the platform.
            </p>
            <h2>Contact</h2>
            <p>
              Questions? Email <a href="mailto:legal@qr-maker.dev">legal@qr-maker.dev</a>.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
