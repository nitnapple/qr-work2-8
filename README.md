# qr-maker.dev — Next.js QR Code Platform

A production-ready, mobile-first QR code platform built with Next.js 14, React, TypeScript, and Tailwind CSS.

## Tech Stack

- **Next.js 14** — App Router, SSR/SSG, Metadata API
- **React 18** — Client components where needed
- **TypeScript** — Full type safety
- **Tailwind CSS** — Utility-first styling
- **qrcode** — QR generation library
- **lucide-react** — Icon system

## Features

- ✅ Free QR code generator (25+ types)
- ✅ Live preview with instant QR generation
- ✅ Custom colors, foreground/background
- ✅ Error correction level control
- ✅ Dynamic QR code upgrade flow
- ✅ Pricing page with billing toggle
- ✅ SEO-optimized landing pages for every QR type
- ✅ Static site generation (SSG) for public pages
- ✅ Sitemap.xml auto-generated
- ✅ Robots.txt configured
- ✅ Schema.org structured data (FAQ, breadcrumbs, WebApp)
- ✅ Open Graph and Twitter card metadata
- ✅ Mobile-first responsive design
- ✅ Bottom navigation for mobile
- ✅ Templates gallery
- ✅ Blog structure
- ✅ API docs page
- ✅ FAQ with schema markup
- ✅ Testimonials
- ✅ Use case pages

## Project Structure

```
qr-maker-dev/
├── app/
│   ├── layout.tsx              # Root layout + global SEO metadata
│   ├── page.tsx                # Homepage
│   ├── globals.css             # Global styles + Tailwind
│   ├── sitemap.ts              # Auto-generated sitemap
│   ├── robots.ts               # Robots.txt
│   ├── not-found.tsx           # 404 page
│   ├── qr-code-generator/
│   │   ├── page.tsx            # Main generator page
│   │   └── [slug]/page.tsx     # Dynamic QR type pages (SSG)
│   ├── pricing/page.tsx
│   ├── features/page.tsx
│   ├── templates/page.tsx
│   ├── blog/page.tsx
│   ├── faq/page.tsx
│   ├── use-cases/page.tsx
│   └── api-docs/page.tsx
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── MobileNav.tsx
│   ├── qr/
│   │   ├── QRGenerator.tsx     # Main interactive generator
│   │   ├── QRTypeSelector.tsx  # Tab selector for QR types
│   │   └── QRFieldInputs.tsx   # Dynamic form inputs per type
│   └── marketing/
│       ├── Hero.tsx
│       ├── Features.tsx
│       ├── UseCases.tsx
│       ├── Testimonials.tsx
│       ├── PricingSection.tsx
│       ├── FAQSection.tsx
│       └── CTASection.tsx
├── lib/
│   ├── constants.ts            # QR types, pricing, testimonials, data
│   └── qr-utils.ts             # QR content builders + helpers
├── types/
│   └── index.ts                # TypeScript types
├── public/                     # Static assets
├── tailwind.config.ts
├── next.config.js
└── tsconfig.json
```

## Setup & Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## SEO Pages Generated

Static pages for every major QR type:
- `/qr-code-generator/url`
- `/qr-code-generator/wifi`
- `/qr-code-generator/vcard`
- `/qr-code-generator/restaurant-menu`
- `/qr-code-generator/real-estate`
- `/qr-code-generator/business-card`
- `/qr-code-generator/event`
- `/qr-code-generator/pdf`
- `/qr-code-generator/payment`
- `/qr-code-generator/social-link`

All generated at build time with `generateStaticParams()`.

## Environment Variables

Create `.env.local` for local development:

```env
NEXT_PUBLIC_SITE_URL=https://qr-maker.dev
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=https://qr-maker.dev
```

## Extending the Platform

### Adding a new QR type
1. Add entry to `QR_TYPES` in `lib/constants.ts`
2. Add content builder case in `lib/qr-utils.ts` → `buildQRContent()`
3. Add input fields in `components/qr/QRFieldInputs.tsx`
4. Add page content in `app/qr-code-generator/[slug]/page.tsx`

### Adding a new pricing plan
1. Update `PRICING_PLANS` in `lib/constants.ts`
2. PricingSection renders automatically

## Deployment

This project is optimized for Vercel deployment:

```bash
# Deploy to Vercel
npx vercel --prod
```

Or push to a GitHub repo and connect to Vercel for automatic deployments.

## License

Built for qr-maker.dev. All rights reserved.
