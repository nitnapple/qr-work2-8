import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import CTASection from '@/components/marketing/CTASection'
import { ArrowRight } from 'lucide-react'

export const metadata: Metadata = {
  title: 'QR Code Use Cases — For Restaurants, Real Estate, Events & More',
  description: 'Explore QR code use cases for US businesses. Restaurants, real estate, events, business cards, product packaging, marketing campaigns, and more.',
  alternates: { canonical: 'https://qr-maker.dev/use-cases' },
}

const USE_CASES_FULL = [
  { title: 'Restaurants & Cafés', description: 'Replace physical menus with contactless digital menus. Collect Google reviews, share Wi-Fi passwords, and run loyalty programs.', icon: '🍽️', slug: 'restaurant-menu', color: 'bg-orange-50 border-orange-100', examples: ['Digital menu', 'Wi-Fi login', 'Google review link', 'Loyalty card'] },
  { title: 'Real Estate', description: 'Add QR codes to yard signs, flyers, and business cards. Link directly to property listings, virtual tours, and agent contact cards.', icon: '🏡', slug: 'real-estate', color: 'bg-emerald-50 border-emerald-100', examples: ['Property listings', 'Virtual tours', 'Agent contact', 'Open house sign-in'] },
  { title: 'Events', description: 'Streamline event check-in, share schedules, link to speaker bios, and help attendees connect from a single QR code.', icon: '🎪', slug: 'event', color: 'bg-purple-50 border-purple-100', examples: ['Ticket scanning', 'Event schedule', 'Speaker bios', 'Networking cards'] },
  { title: 'Business Cards', description: 'Print a QR code on your card that links to your digital contact profile. Update your details anytime without reprinting.', icon: '💼', slug: 'business-card', color: 'bg-blue-50 border-blue-100', examples: ['vCard download', 'LinkedIn profile', 'Portfolio link', 'Calendar booking'] },
  { title: 'Product Packaging', description: 'Add QR codes to packaging to share product info, warranty registration, reorder links, and how-to videos.', icon: '📦', slug: 'pdf', color: 'bg-amber-50 border-amber-100', examples: ['Product info', 'Warranty form', 'Reorder link', 'How-to video'] },
  { title: 'Marketing Campaigns', description: 'Track print and out-of-home campaigns with dynamic QR codes. See scan counts, locations, and devices then update destination anytime.', icon: '📊', slug: 'url', color: 'bg-indigo-50 border-indigo-100', examples: ['Campaign tracking', 'A/B testing', 'Print ads', 'Billboard QR'] },
  { title: 'Healthcare & Clinics', description: 'Share patient intake forms, appointment booking links, and health information digitally — reducing paperwork and wait times.', icon: '🏥', slug: 'url', color: 'bg-red-50 border-red-100', examples: ['Intake forms', 'Appointment booking', 'Health resources', 'Staff contacts'] },
  { title: 'Retail & E-commerce', description: 'Drive in-store shoppers online for reviews, loyalty points, or exclusive digital deals. Bridge the gap between physical and digital.', icon: '🛍️', slug: 'url', color: 'bg-pink-50 border-pink-100', examples: ['Product pages', 'Loyalty rewards', 'Exclusive deals', 'Review requests'] },
  { title: 'Education & Schools', description: 'Share class materials, assignment links, and parent communications instantly. Works on any smartphone without an app.', icon: '🎓', slug: 'url', color: 'bg-cyan-50 border-cyan-100', examples: ['Course materials', 'Assignment links', 'Parent portal', 'Event info'] },
  { title: 'Payments', description: 'Accept payments via Venmo, PayPal, Cash App, or Stripe by linking your payment profile to a QR code.', icon: '💳', slug: 'payment', color: 'bg-green-50 border-green-100', examples: ['Venmo / PayPal', 'Stripe checkout', 'Tip jar', 'Donation link'] },
  { title: 'Social Media', description: 'Share all your social profiles in one scan — Instagram, TikTok, YouTube, Twitter, and more from a single link.', icon: '📱', slug: 'social-link', color: 'bg-violet-50 border-violet-100', examples: ['Instagram', 'TikTok', 'YouTube', 'Link-in-bio'] },
  { title: 'PDF Documents', description: 'Link to menus, brochures, catalogues, or reports. Update the PDF anytime without replacing the printed QR code.', icon: '📄', slug: 'pdf', color: 'bg-slate-50 border-slate-100', examples: ['Brochures', 'Catalogues', 'Menus', 'Reports'] },
]

const INDUSTRIES = [
  { name: 'Food & Beverage', icon: '🍕' },
  { name: 'Real Estate', icon: '🏠' },
  { name: 'Hospitality', icon: '🏨' },
  { name: 'Retail', icon: '🛒' },
  { name: 'Healthcare', icon: '💊' },
  { name: 'Education', icon: '📚' },
  { name: 'Events', icon: '🎉' },
  { name: 'Non-profit', icon: '❤️' },
]

export default function UseCasesPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        {/* Hero */}
        <div className="bg-gradient-to-br from-brand-50 via-white to-purple-50 border-b border-gray-100 py-16 text-center">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <span className="chip mb-4">Use cases</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              QR codes for every US business
            </h1>
            <p className="text-gray-500 text-lg max-w-xl mx-auto mb-8">
              See how businesses across America are using QR Maker to grow their brand and streamline operations.
            </p>
            <Link href="/qr-code-generator" className="btn-primary text-base px-7 py-3.5 gap-2.5 inline-flex items-center">
              Create your free QR code <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* Industries strip */}
        <div className="bg-white border-b border-gray-100 py-5">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex gap-3 overflow-x-auto pb-1 flex-wrap justify-center">
              {INDUSTRIES.map(({ name, icon }) => (
                <span key={name} className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-sm text-gray-600 font-medium whitespace-nowrap">
                  <span>{icon}</span> {name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Cards grid */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {USE_CASES_FULL.map(({ title, description, icon, slug, color, examples }) => (
                <div key={title} className={`flex flex-col gap-4 p-6 rounded-2xl border bg-white hover:shadow-medium transition-all duration-200 ${color}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl" aria-hidden="true">{icon}</span>
                    <h2 className="font-display font-semibold text-gray-900 text-lg">{title}</h2>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed flex-1">{description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {examples.map((ex) => (
                      <span key={ex} className="px-2.5 py-1 bg-white border border-gray-200 text-xs text-gray-600 rounded-full font-medium">{ex}</span>
                    ))}
                  </div>
                  <Link href={`/qr-code-generator/${slug}`} className="flex items-center gap-1.5 text-sm text-brand-600 font-semibold hover:text-brand-700 transition-colors mt-auto pt-2 border-t border-gray-100">
                    Create {title} QR code <ArrowRight size={14} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-white border-y border-gray-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
              {[
                { value: '12+', label: 'QR code types' },
                { value: 'Free', label: 'To get started' },
                { value: 'PNG/SVG/PDF', label: 'Export formats' },
                { value: '∞', label: 'Static QR codes' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <div className="font-display text-3xl font-bold text-brand-600 mb-1">{value}</div>
                  <div className="text-sm text-gray-500">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CTASection />
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
