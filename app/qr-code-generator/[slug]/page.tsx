import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import QRGenerator from '@/components/qr/QRGenerator'
import CTASection from '@/components/marketing/CTASection'
import FAQSection from '@/components/marketing/FAQSection'

interface PageContent {
  slug: string
  title: string
  headline: string
  description: string
  metaDescription: string
  benefits: string[]
  useCaseExample: string
  icon: string
  color: string
}

const PAGE_CONTENT: PageContent[] = [
  {
    slug: 'url',
    title: 'URL QR Code Generator',
    headline: 'Turn any link into a scannable QR code',
    description: 'Generate a QR code for any URL instantly. Link to your website, landing page, social profile, online store, or any web address. Dynamic URL QR codes let you update the destination anytime.',
    metaDescription: 'Free URL QR code generator. Create a QR code for any website link instantly. Custom colors, logos, and scan analytics. Download PNG or SVG.',
    benefits: ['Link to any website or landing page', 'Update the URL anytime with dynamic codes', 'Track scans by location, device, and time', 'Works with Google, Shopify, Etsy, and any URL'],
    useCaseExample: 'Perfect for: business cards, product packaging, marketing flyers, social media bios, and print ads.',
    icon: '🔗',
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    slug: 'wifi',
    title: 'Wi-Fi QR Code Generator',
    headline: 'Let guests connect to Wi-Fi instantly — no password needed',
    description: 'Create a Wi-Fi QR code that connects guests to your network automatically when scanned. Perfect for restaurants, hotels, coffee shops, offices, and Airbnb rentals.',
    metaDescription: 'Free Wi-Fi QR code generator. Create a QR code for your network so guests can connect instantly without typing a password. Free to download.',
    benefits: ['No password typing — instant connection', 'Works on iPhone and Android', 'Include on table tents, signs, and menus', 'Supports WPA2, WPA3, and open networks'],
    useCaseExample: 'Perfect for: restaurants, coffee shops, hotels, Airbnb, dentist offices, and any guest-facing space.',
    icon: '📶',
    color: 'bg-sky-50 text-sky-600',
  },
  {
    slug: 'vcard',
    title: 'vCard QR Code Generator — Digital Business Card',
    headline: 'Share your contact info with one scan',
    description: 'Create a QR code that saves your full contact information — name, phone, email, company, and website — directly to someone\'s phone contacts. The modern replacement for paper business cards.',
    metaDescription: 'Free vCard QR code generator. Create a digital business card QR code with your name, phone, email, and company. Download and add to your business card.',
    benefits: ['Name, phone, email, company, website in one code', 'Saves directly to phone contacts on scan', 'Works on all iOS and Android devices', 'Update contact details with dynamic vCard (Pro)'],
    useCaseExample: 'Perfect for: business cards, name badges, email signatures, resumes, and networking events.',
    icon: '👤',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    slug: 'restaurant-menu',
    title: 'Restaurant Menu QR Code Generator',
    headline: 'Give guests a contactless menu in seconds',
    description: 'Create a restaurant menu QR code that links to your digital menu, PDF, or website. Update the menu anytime without reprinting — just change the link on your dynamic QR code.',
    metaDescription: 'Free restaurant menu QR code generator. Create a QR code for your digital menu. Update anytime without reprinting. Custom branding available.',
    benefits: ['Link to any online menu, PDF, or ordering system', 'Update menu and prices anytime without reprinting', 'Track how often guests scan your menu', 'Customizable with your restaurant\'s brand colors'],
    useCaseExample: 'Perfect for: table tents, menus, window signs, and takeout packaging at restaurants, bars, and cafes across the US.',
    icon: '🍽',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    slug: 'real-estate',
    title: 'Real Estate QR Code Generator',
    headline: 'Put every listing\'s details in a single scan',
    description: 'Create dynamic QR codes for property listings. Link to virtual tours, listing pages, or agent contact cards. Update the destination anytime — perfect when prices or details change.',
    metaDescription: 'Free real estate QR code generator. Create QR codes for property listings, virtual tours, and agent cards. Update destination without reprinting listing signs.',
    benefits: ['Link to Zillow, MLS, or your own listing page', 'Update price or details without reprinting signs', 'Track scan interest per property', 'Generate agent contact vCard QR codes'],
    useCaseExample: 'Perfect for: for-sale signs, open house flyers, listing brochures, and agent business cards.',
    icon: '🏡',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    slug: 'business-card',
    title: 'Business Card QR Code Generator',
    headline: 'Modern business cards start with a QR code',
    description: 'Add a QR code to your business card that instantly shares your contact info, website, LinkedIn, portfolio, or any link. Make every card more powerful without changing the design.',
    metaDescription: 'Free business card QR code generator. Add a QR code to your business card with contact info, website, or LinkedIn. Download in print-ready high resolution.',
    benefits: ['Share contact info, website, or LinkedIn instantly', 'High-res download for print at 300 DPI', 'Custom colors to match your brand', 'Dynamic codes let you update links after printing'],
    useCaseExample: 'Perfect for: business cards, letterheads, brochures, and printed materials for professionals in any industry.',
    icon: '💼',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    slug: 'event',
    title: 'Event QR Code Generator',
    headline: 'Turn any event into a seamless digital experience',
    description: 'Create QR codes for events that link to schedules, ticketing, RSVP forms, calendar invites, or event websites. Dynamic event QR codes update automatically if your plans change.',
    metaDescription: 'Free event QR code generator. Create QR codes for event schedules, ticketing, RSVPs, and calendar invites. Dynamic codes update if event details change.',
    benefits: ['Link to event page, ticket portal, or RSVP form', 'Add calendar invites in one scan', 'Update event details without reprinting', 'Track attendee scan activity'],
    useCaseExample: 'Perfect for: conferences, concerts, weddings, trade shows, corporate events, and pop-up experiences.',
    icon: '🎪',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    slug: 'pdf',
    title: 'PDF QR Code Generator',
    headline: 'Share any document with a single scan',
    description: 'Create a QR code that links directly to a PDF — product manuals, menus, brochures, catalogs, or any document. Dynamic PDF QR codes let you swap the file anytime without reprinting.',
    metaDescription: 'Free PDF QR code generator. Create a QR code that links to any PDF document. Update the PDF anytime with dynamic codes. Download PNG or SVG.',
    benefits: ['Link to any hosted PDF instantly', 'Replace the PDF anytime with a dynamic code', 'Track how often your document is accessed', 'Ideal for product inserts, menus, and catalogs'],
    useCaseExample: 'Perfect for: product packaging, user manuals, restaurant menus, real estate brochures, and company documents.',
    icon: '📄',
    color: 'bg-rose-50 text-rose-600',
  },
  {
    slug: 'payment',
    title: 'Payment QR Code Generator',
    headline: 'Accept payments with a scan',
    description: 'Generate a QR code that links directly to your payment page — Stripe, PayPal, Venmo, Cash App, or any checkout URL. Perfect for in-person sales, invoices, and tipping.',
    metaDescription: 'Free payment QR code generator. Create a QR code for Stripe, PayPal, Venmo, Cash App, or any payment link. Accept payments in person instantly.',
    benefits: ['Works with Stripe, PayPal, Venmo, Cash App, and more', 'Accept in-person payments without a card reader', 'Add to invoices, menus, or signs', 'Dynamic codes let you change the payment link'],
    useCaseExample: 'Perfect for: food trucks, pop-ups, freelancers, service businesses, tips at restaurants, and contactless checkout.',
    icon: '💳',
    color: 'bg-teal-50 text-teal-600',
  },
  {
    slug: 'social-link',
    title: 'Social Profile QR Code Generator',
    headline: 'Grow your following with a single scan',
    description: 'Create a QR code that links to your Instagram, TikTok, LinkedIn, YouTube, Twitter, or any social profile. Perfect for packaging, business cards, and in-store displays.',
    metaDescription: 'Free social media QR code generator. Create a QR code for Instagram, TikTok, LinkedIn, YouTube, or any social profile. Download and share anywhere.',
    benefits: ['Link to any social platform or Linktree page', 'Grow your audience from physical touchpoints', 'Track scan conversions to followers', 'Dynamic codes let you update your profile link'],
    useCaseExample: 'Perfect for: packaging, business cards, storefronts, events, restaurants, and any branded print material.',
    icon: '📲',
    color: 'bg-pink-50 text-pink-600',
  },
]

export function generateStaticParams() {
  return PAGE_CONTENT.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = PAGE_CONTENT.find((p) => p.slug === slug)
  if (!page) return {}
  return {
    title: page.title,
    description: page.metaDescription,
    alternates: { canonical: `https://qr-maker.dev/qr-code-generator/${page.slug}` },
    openGraph: {
      title: `${page.title} | QR Maker`,
      description: page.metaDescription,
      url: `https://qr-maker.dev/qr-code-generator/${page.slug}`,
    },
  }
}

export default async function QRTypePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = PAGE_CONTENT.find((p) => p.slug === slug)
  if (!page) notFound()

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://qr-maker.dev' },
      { '@type': 'ListItem', position: 2, name: 'QR Code Generator', item: 'https://qr-maker.dev/qr-code-generator' },
      { '@type': 'ListItem', position: 3, name: page.title, item: `https://qr-maker.dev/qr-code-generator/${page.slug}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        {/* Hero */}
        <section className="bg-white border-b border-gray-100 py-10 md:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <nav className="text-xs text-gray-400 mb-5">
              <Link href="/" className="hover:text-gray-600">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/qr-code-generator" className="hover:text-gray-600">QR Code Generator</Link>
              <span className="mx-2">/</span>
              <span className="text-gray-700">{page.title}</span>
            </nav>
            <div className="flex flex-col lg:flex-row gap-12 items-start">
              <div className="lg:max-w-lg">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-5 ${page.color} border`}>
                  {page.icon}
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  {page.headline}
                </h1>
                <p className="text-gray-500 text-base leading-relaxed mb-6">{page.description}</p>
                <ul className="space-y-2.5 mb-6">
                  {page.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg viewBox="0 0 9 7" width="9" height="7" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 3.5l2.5 2.5 5-5"/></svg>
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-gray-400 italic">{page.useCaseExample}</p>
              </div>

              {/* Generator */}
              <div className="w-full lg:flex-1">
                <Suspense fallback={<div className="h-[600px] bg-white rounded-2xl border border-gray-100 shadow-soft animate-pulse flex items-center justify-center text-gray-400">Loading generator...</div>}>
                  <QRGenerator />
                </Suspense>
              </div>
            </div>
          </div>
        </section>

        <FAQSection limit={4} />
        <CTASection />
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
