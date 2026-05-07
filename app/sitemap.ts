import type { MetadataRoute } from 'next'
import { QR_TYPES } from '@/lib/constants'

const BASE = 'https://qr-maker.dev'

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE}/qr-code-generator`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE}/pricing`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/features`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/templates`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/faq`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/api-docs`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/contact`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.4 },
  ]

  const qrTypePages: MetadataRoute.Sitemap = QR_TYPES
    .filter((t) => t.seoSlug)
    .map((t) => ({
      url: `${BASE}/qr-code-generator/${t.seoSlug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    }))

  const blogPosts: MetadataRoute.Sitemap = [
    'static-vs-dynamic-qr-codes',
    'qr-codes-for-restaurants',
    'best-qr-code-size-for-printing',
    'qr-codes-for-business-cards',
    'how-to-track-qr-code-scans',
    'qr-code-real-estate',
  ].map((slug) => ({
    url: `${BASE}/blog/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticPages, ...qrTypePages, ...blogPosts]
}
