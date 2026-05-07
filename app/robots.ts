import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard/', '/account/', '/api/', '/_next/'],
      },
    ],
    sitemap: 'https://qr-maker.dev/sitemap.xml',
    host: 'https://qr-maker.dev',
  }
}
