import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'

export const metadata: Metadata = {
  title: 'Blog — QR Code Tips, Guides & Best Practices',
  description:
    'Learn how to use QR codes for your business. Guides on static vs dynamic QR codes, best practices for restaurants, real estate, events, packaging, and marketing campaigns.',
  alternates: { canonical: 'https://qr-maker.dev/blog' },
}

const POSTS = [
  {
    slug: 'static-vs-dynamic-qr-codes',
    title: 'Static vs. Dynamic QR Codes: Which One Does Your Business Need?',
    excerpt: 'Understand the key differences between static and dynamic QR codes, when to use each, and how dynamic codes can save you time and money.',
    category: 'Guide',
    readTime: '5 min read',
    date: 'June 12, 2024',
    color: 'bg-indigo-50',
  },
  {
    slug: 'qr-codes-for-restaurants',
    title: 'How Restaurants Are Using QR Codes to Increase Table Turns in 2024',
    excerpt: 'From contactless menus to review collection and loyalty programs — here\'s how US restaurant owners are using QR codes to grow revenue.',
    category: 'Restaurants',
    readTime: '7 min read',
    date: 'June 5, 2024',
    color: 'bg-orange-50',
  },
  {
    slug: 'best-qr-code-size-for-printing',
    title: 'What\'s the Best QR Code Size for Printing? A Complete Guide',
    excerpt: 'Print too small and your QR code won\'t scan. Print too large and it looks out of place. Here\'s exactly how to size QR codes for every print format.',
    category: 'Design',
    readTime: '4 min read',
    date: 'May 28, 2024',
    color: 'bg-emerald-50',
  },
  {
    slug: 'qr-codes-for-business-cards',
    title: 'How to Add a QR Code to Your Business Card (And What to Link)',
    excerpt: 'A modern business card with a QR code makes sharing your contact info effortless. Here\'s the right way to design and deploy it.',
    category: 'Business Cards',
    readTime: '4 min read',
    date: 'May 20, 2024',
    color: 'bg-blue-50',
  },
  {
    slug: 'how-to-track-qr-code-scans',
    title: 'How to Track QR Code Scans: Analytics for Marketers',
    excerpt: 'Dynamic QR codes give you powerful scan data. Learn how to read your analytics dashboard, measure campaign ROI, and optimize QR placement.',
    category: 'Analytics',
    readTime: '6 min read',
    date: 'May 14, 2024',
    color: 'bg-purple-50',
  },
  {
    slug: 'qr-code-real-estate',
    title: 'How Real Estate Agents Are Closing More Deals with QR Codes',
    excerpt: 'Property signs with QR codes drive more listing inquiries. Here\'s how top US real estate agents are using them to generate leads 24/7.',
    category: 'Real Estate',
    readTime: '5 min read',
    date: 'May 6, 2024',
    color: 'bg-teal-50',
  },
]

export default function BlogPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        <div className="bg-white border-b border-gray-100 py-12 text-center">
          <span className="chip mb-4">Blog</span>
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-3">
            QR code tips & guides
          </h1>
          <p className="text-gray-500">Practical guides for US businesses.</p>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {POSTS.map((p) => (
              <Link
                key={p.slug}
                href={`/blog/${p.slug}`}
                className="group bg-white rounded-2xl border border-gray-100 shadow-soft hover:shadow-medium transition-all overflow-hidden"
              >
                <div className={`h-28 ${p.color} flex items-center justify-center text-4xl`}>
                  {p.category === 'Restaurants' ? '🍽' :
                   p.category === 'Real Estate' ? '🏡' :
                   p.category === 'Analytics' ? '📊' :
                   p.category === 'Business Cards' ? '💼' :
                   p.category === 'Design' ? '🎨' : '📖'}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-100">
                      {p.category}
                    </span>
                    <span className="text-xs text-gray-400">{p.readTime}</span>
                  </div>
                  <h2 className="font-display font-semibold text-gray-900 leading-snug mb-2 group-hover:text-brand-600 transition-colors text-base">
                    {p.title}
                  </h2>
                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{p.excerpt}</p>
                  <p className="text-xs text-gray-400 mt-3">{p.date}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
