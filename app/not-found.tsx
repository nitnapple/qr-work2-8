import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-7xl mb-6">🔍</div>
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-3">Page not found</h1>
          <p className="text-gray-500 mb-8 leading-relaxed">
            The page you're looking for doesn't exist. Maybe it was moved, or the URL is incorrect.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/" className="btn-primary">Go to homepage</Link>
            <Link href="/qr-code-generator" className="btn-secondary">Create a QR code</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
