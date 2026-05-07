import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'

export const metadata: Metadata = {
  title: 'QR Code API — Generate QR Codes Programmatically',
  description:
    'QR Maker REST API for generating, managing, and analyzing QR codes programmatically.',
  alternates: { canonical: 'https://qr-maker.dev/api-docs' },
}

const ENDPOINTS = [
  { method: 'POST', path: '/v1/qr', description: 'Generate a new QR code' },
  { method: 'GET', path: '/v1/qr/:id', description: 'Retrieve a QR code by ID' },
  { method: 'PATCH', path: '/v1/qr/:id', description: 'Update a dynamic QR destination' },
  { method: 'DELETE', path: '/v1/qr/:id', description: 'Delete a QR code' },
  { method: 'GET', path: '/v1/qr/:id/analytics', description: 'Get scan analytics for a code' },
  { method: 'POST', path: '/v1/qr/batch', description: 'Create multiple QR codes in bulk' },
]

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-sky-100 text-sky-700',
  POST: 'bg-emerald-100 text-emerald-700',
  PATCH: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
}

const EXAMPLE_REQUEST = `curl -X POST https://api.qr-maker.dev/v1/qr \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "type": "url",
    "content": "https://your-website.com",
    "options": {
      "fg_color": "#4F46E5",
      "bg_color": "#FFFFFF",
      "error_level": "M",
      "size": 512
    }
  }'`

const EXAMPLE_RESPONSE = `{
  "id": "qr_01J2XK9VHF4MTKP6B3W8ZD7N",
  "type": "url",
  "content": "https://your-website.com",
  "dynamic": false,
  "created_at": "2024-06-15T14:22:11Z",
  "download_url": "https://cdn.qr-maker.dev/qr_01J2XK9VHF.png",
  "scan_url": "https://qr-maker.dev/s/abc123"
}`

export default function APIPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        <div className="bg-white border-b border-gray-100 py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <span className="chip mb-4">Developer API</span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              QR Maker API
            </h1>
            <p className="text-gray-500 text-lg max-w-2xl leading-relaxed mb-6">
              Generate, manage, and analyze QR codes programmatically. Free to use.
            </p>
            <div className="flex gap-3">
              <a href="/pricing" className="btn-primary">Get API access</a>
              <a href="/contact" className="btn-secondary">Talk to sales</a>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10">
          {/* Base URL */}
          <div>
            <h2 className="font-display font-semibold text-gray-900 text-xl mb-3">Base URL</h2>
            <div className="bg-gray-900 text-gray-100 rounded-xl p-4 font-mono text-sm">
              https://api.qr-maker.dev
            </div>
          </div>

          {/* Endpoints */}
          <div>
            <h2 className="font-display font-semibold text-gray-900 text-xl mb-4">Endpoints</h2>
            <div className="space-y-2">
              {ENDPOINTS.map((e) => (
                <div
                  key={e.path}
                  className="flex items-center gap-3 p-3.5 bg-white border border-gray-100 rounded-xl shadow-soft"
                >
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg flex-shrink-0 font-mono ${METHOD_COLORS[e.method]}`}>
                    {e.method}
                  </span>
                  <code className="text-sm text-gray-800 flex-1 font-mono">{e.path}</code>
                  <span className="text-sm text-gray-400 hidden sm:block">{e.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Example */}
          <div>
            <h2 className="font-display font-semibold text-gray-900 text-xl mb-4">Example request</h2>
            <div className="bg-gray-900 rounded-xl overflow-hidden">
              <div className="px-4 py-2 border-b border-gray-700 flex items-center gap-2">
                <span className="text-xs text-gray-400 font-mono">cURL</span>
              </div>
              <pre className="p-4 text-sm text-gray-100 overflow-x-auto font-mono leading-relaxed">
                {EXAMPLE_REQUEST}
              </pre>
            </div>
          </div>

          <div>
            <h2 className="font-display font-semibold text-gray-900 text-xl mb-4">Example response</h2>
            <div className="bg-gray-900 rounded-xl overflow-hidden">
              <div className="px-4 py-2 border-b border-gray-700">
                <span className="text-xs text-emerald-400 font-mono">200 OK</span>
              </div>
              <pre className="p-4 text-sm text-gray-100 overflow-x-auto font-mono leading-relaxed">
                {EXAMPLE_RESPONSE}
              </pre>
            </div>
          </div>

          {/* CTA */}
          <div className="bg-brand-50 border border-brand-100 rounded-2xl p-6">
            <h3 className="font-display font-semibold text-gray-900 text-lg mb-2">
              Ready to integrate?
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              API access is available for all users.
              Includes Node.js and Python SDKs, webhook support, and full documentation.
            </p>
            <a href="/signup" className="btn-primary">Create free account</a>
          </div>
        </div>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
