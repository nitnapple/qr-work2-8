import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'

export const metadata: Metadata = {
  title: 'Privacy Policy — QR Maker',
  description: 'QR Maker privacy policy. Learn how we collect, use, and protect your data. CCPA and GDPR compliant.',
  alternates: { canonical: 'https://qr-maker.dev/privacy' },
}

const SECTIONS = [
  {
    id: 'overview',
    title: '1. Overview',
    content: `QR Maker ("we," "us," or "our") is committed to protecting your privacy. This Privacy Policy explains what personal data we collect, why we collect it, how we use it, and your rights — written in plain English, not legalese. By using qr-maker.dev, you agree to the practices described in this policy.`,
  },
  {
    id: 'what-we-collect',
    title: '2. Information we collect',
    content: `We collect information in three ways:

Account information — When you sign up, we collect your email address and (optionally) your full name. If you sign in with Google, we receive your name and email from Google's OAuth service.

Usage information — When you use QR Maker we automatically collect browser type, device type, IP address, pages visited, and time spent on pages. This helps us improve the product.

QR scan analytics — For dynamic QR codes, we collect aggregate scan data including total scans, unique scans, device type, browser, operating system, country, US state, and time of scan. We do not collect the personal data of people who scan your QR codes.

`,
  },
  {
    id: 'how-we-use',
    title: '3. How we use your information',
    content: `We use your data to:
• Provide and operate the QR Maker platform
• Send you transactional emails (account confirmation, password reset, receipts)
• Provide scan analytics dashboards for your dynamic QR codes
• Improve the product based on aggregate usage patterns
• Detect and prevent abuse, fraud, or security issues
• Respond to your support requests
• Send product update emails (you can unsubscribe anytime)

We do not use your data to serve advertisements and we do not sell your data to any third party — ever.`,
  },
  {
    id: 'data-sharing',
    title: '4. Data sharing & sub-processors',
    content: `We share your data only with service providers necessary to operate QR Maker. Each is contractually bound to protect your data and may not use it for their own purposes.

• Supabase — Authentication and database hosting (United States)

• Vercel — Website hosting and serverless functions (United States)
• Resend — Transactional email delivery (United States)
• PostHog — Product analytics, anonymised (United States)

We do not share your data with advertisers, data brokers, or any other third party outside of the above.`,
  },
  {
    id: 'cookies',
    title: '5. Cookies',
    content: `We use a small number of cookies strictly necessary to operate the site:

• Session cookie — Keeps you logged in between page loads
• CSRF token — Protects your account from cross-site request forgery

We do not use advertising cookies, tracking pixels, or third-party retargeting cookies. You can disable cookies in your browser but this will prevent you from staying logged in.`,
  },
  {
    id: 'data-retention',
    title: '6. Data retention',
    content: `We retain your account data for as long as your account is active. If you delete your account, we permanently delete all associated data within 30 days, except where we are legally required to retain records.

Scan analytics data is retained for 24 months. QR codes and associated data are retained as long as your account exists.`,
  },
  {
    id: 'security',
    title: '7. Security',
    content: `We take reasonable measures to protect your data. All data is encrypted in transit using TLS 1.2+. Passwords are hashed using bcrypt and never stored in plain text. Access to production databases is restricted to authorised personnel only. We perform regular security reviews.

No method of transmission over the internet is 100% secure. If you discover a security vulnerability, please contact us at security@qr-maker.dev.`,
  },
  {
    id: 'ccpa',
    title: '8. CCPA rights (California residents)',
    content: `If you are a California resident, you have the following rights under the California Consumer Privacy Act (CCPA):

• Right to know — You can request a copy of the personal information we hold about you.
• Right to delete — You can request that we delete your personal information.
• Right to opt out — We do not sell personal information. There is nothing to opt out of.
• Right to non-discrimination — We will not discriminate against you for exercising these rights.

To exercise any of these rights, email privacy@qr-maker.dev. We will respond within 45 days.`,
  },
  {
    id: 'gdpr',
    title: '9. GDPR rights (EEA & UK users)',
    content: `If you are located in the European Economic Area or United Kingdom, you have rights under GDPR including: the right to access your data, right to rectification, right to erasure ("right to be forgotten"), right to restrict processing, right to data portability, and right to object to processing.

Our lawful basis for processing is: contract performance (operating your account), legitimate interests (product improvement and security), and consent (marketing emails).

To exercise your rights, email privacy@qr-maker.dev.`,
  },
  {
    id: 'children',
    title: '10. Children\'s privacy',
    content: `QR Maker is not directed at children under 13. We do not knowingly collect personal information from children under 13. If you believe we have inadvertently collected data from a child under 13, please contact us at privacy@qr-maker.dev and we will delete it promptly.`,
  },
  {
    id: 'changes',
    title: '11. Changes to this policy',
    content: `We may update this Privacy Policy from time to time. When we make material changes, we will notify you by email (to the address associated with your account) and update the "Last updated" date at the top of this page. Continued use of QR Maker after changes constitutes acceptance of the updated policy.`,
  },
  {
    id: 'contact',
    title: '12. Contact us',
    content: `Questions, requests, or concerns about this Privacy Policy? We are happy to help.

Email: privacy@qr-maker.dev
Website: qr-maker.dev/contact

We aim to respond to all privacy-related inquiries within 5 business days.`,
  },
]

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8 bg-white">

        {/* Header */}
        <div className="bg-gradient-to-br from-brand-50 via-white to-purple-50 border-b border-gray-100 py-14 text-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <span className="chip mb-4">Legal</span>
            <h1 className="font-display text-4xl font-bold text-gray-900 mb-3">Privacy Policy</h1>
            <p className="text-gray-500 text-base">
              Last updated: <strong>April 23, 2025</strong> · Effective: April 23, 2025
            </p>
            <div className="flex items-center justify-center gap-3 mt-4 flex-wrap">
              <span className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600">✓ CCPA Compliant</span>
              <span className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600">✓ GDPR Compliant</span>
              <span className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600">✓ We never sell your data</span>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col lg:flex-row gap-10">

            {/* Sidebar table of contents */}
            <aside className="lg:w-64 flex-shrink-0">
              <div className="sticky top-24 bg-gray-50 rounded-2xl border border-gray-100 p-5">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Contents</p>
                <nav className="space-y-1">
                  {SECTIONS.map(({ id, title }) => (
                    <a
                      key={id}
                      href={`#${id}`}
                      className="block text-sm text-gray-500 hover:text-brand-600 hover:bg-white rounded-lg px-3 py-1.5 transition-colors"
                    >
                      {title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 min-w-0">

              {/* Quick summary box */}
              <div className="bg-brand-50 border border-brand-100 rounded-2xl p-6 mb-10">
                <h2 className="font-display font-semibold text-brand-900 mb-3 text-lg">The short version</h2>
                <ul className="space-y-2 text-sm text-brand-800">
                  {[
                    'We collect your email and usage data to operate QR Maker.',
                    'We never sell your data to advertisers or third parties.',
                    'We use Supabase, Stripe, and Vercel to run the platform.',
                    'You can delete your account and all data at any time.',
                    'California and EU residents have additional rights — see below.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-brand-500 mt-0.5 flex-shrink-0">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sections */}
              <div className="space-y-10">
                {SECTIONS.map(({ id, title, content }) => (
                  <section key={id} id={id} className="scroll-mt-24">
                    <h2 className="font-display text-xl font-semibold text-gray-900 mb-3 pb-2 border-b border-gray-100">
                      {title}
                    </h2>
                    <div className="prose-qr">
                      {content.split('\n').map((para, i) => (
                        para.trim() ? (
                          <p key={i} className={para.startsWith('•') ? 'flex gap-2 my-1' : ''}>
                            {para}
                          </p>
                        ) : null
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              {/* Footer links */}
              <div className="mt-12 pt-8 border-t border-gray-100 flex flex-wrap gap-4">
                <Link href="/terms" className="text-sm text-brand-600 hover:underline font-medium">
                  Terms of Service →
                </Link>
                <Link href="/contact" className="text-sm text-brand-600 hover:underline font-medium">
                  Contact us →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
