import Link from 'next/link'
import Image from 'next/image'

const FOOTER_LINKS = {
  Product: [
    { href: '/qr-code-generator', label: 'QR Generator' },
    { href: '/features', label: 'Features' },
    { href: '/templates', label: 'Templates' },
    { href: '/scan-test', label: 'Scan Tester' },
    { href: '/api-docs', label: 'API' },
  ],
  'QR Types': [
    { href: '/qr-code-generator/url', label: 'URL QR Code' },
    { href: '/qr-code-generator/wifi', label: 'Wi-Fi QR Code' },
    { href: '/qr-code-generator/vcard', label: 'vCard / Contact' },
  ],
  Resources: [
    { href: '/blog', label: 'Blog' },
    { href: '/faq', label: 'FAQ' },
    { href: '/compare', label: 'Compare' },
    { href: '/support', label: 'Support' },
    { href: '/contact', label: 'Contact' },
  ],
}

function XIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.91-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand col */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-display font-bold text-lg text-white mb-3">
              <Image src="/logo.png" alt="QR Maker" width={36} height={36} className="rounded-xl" />
              QR Maker
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Free QR code generator for everyone.
            </p>
            {/* Social */}
            <a
              href="https://x.com/QR_Maker_Dev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs rounded-lg transition-colors mb-4"
            >
              <XIcon size={13} />
              @QR_Maker_Dev
            </a>
            <div className="flex gap-2 flex-wrap">
              <span className="px-2.5 py-1 bg-gray-800 text-gray-400 text-xs rounded-full">SSL secured</span>
              <span className="px-2.5 py-1 bg-gray-800 text-gray-400 text-xs rounded-full">CCPA compliant</span>
            </div>
          </div>

          {/* Link cols */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-white text-sm font-medium mb-4">{heading}</h3>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}
                      className="text-sm text-gray-400 hover:text-gray-200 transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} QR Maker. All rights reserved.
          </p>
          <div className="flex gap-5">
            {[
              { href: '/privacy', label: 'Privacy Policy' },
              { href: '/terms', label: 'Terms of Service' },
              { href: '/cookies', label: 'Cookie Policy' },
            ].map((l) => (
              <Link key={l.href} href={l.href}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
