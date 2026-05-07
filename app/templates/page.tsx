'use client'
import Link from 'next/link'
import { useState } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import CTASection from '@/components/marketing/CTASection'
import { STYLE_PRESETS } from '@/lib/constants'
import { Check } from 'lucide-react'

const TEMPLATES = [
  ...STYLE_PRESETS.map((p) => ({
    id: p.id,
    name: p.name,
    emoji: p.emoji,
    fg: p.fgColor,
    bg: p.bgColor,
    dotStyle: p.dotStyle,
    pro: false,
    category: 'Universal',
    gradient: p.useGradient ?? false,
  })),
  { id: 'navy-pro',       name: 'Navy Pro',        emoji: '💼', fg: '#1E40AF', bg: '#EFF6FF', dotStyle: 'rounded',       pro: false, category: 'Professional',  gradient: false },
  { id: 'healthcare',     name: 'Healthcare',       emoji: '🏥', fg: '#0E7490', bg: '#F0F9FF', dotStyle: 'extra-rounded', pro: false, category: 'Medical',   gradient: false },
  { id: 'education',      name: 'Education',        emoji: '📚', fg: '#7C2D12', bg: '#FFF7ED', dotStyle: 'classy',        pro: false, category: 'Education', gradient: false },
  { id: 'luxury-gold',    name: 'Luxury Gold',      emoji: '✨', fg: '#92400E', bg: '#FFFBEB', dotStyle: 'dots',          pro: false, category: 'Premium',   gradient: false },
  { id: 'retail-red',     name: 'Retail Red',       emoji: '🛍', fg: '#9F1239', bg: '#FFF1F2', dotStyle: 'rounded',       pro: false, category: 'Retail',    gradient: false },
  { id: 'tech-dark',      name: 'Tech Dark',        emoji: '⚡', fg: '#818CF8', bg: '#0F172A', dotStyle: 'extra-rounded', pro: false, category: 'Tech',      gradient: false },
  { id: 'gradient-purple',name: 'Gradient Purple',  emoji: '🔮', fg: '#7C3AED', bg: '#F5F3FF', dotStyle: 'dots',          pro: false, category: 'Creative',  gradient: true  },
  { id: 'gradient-mint',  name: 'Gradient Mint',    emoji: '🌿', fg: '#059669', bg: '#ECFDF5', dotStyle: 'rounded',       pro: false, category: 'Wellness',  gradient: true  },
  { id: 'gradient-fire',  name: 'Gradient Fire',    emoji: '🔥', fg: '#DC2626', bg: '#FFF7ED', dotStyle: 'classy-rounded',pro: false, category: 'Restaurant',gradient: true  },
]

const CATEGORIES = ['All', 'Universal', 'Professional', 'Tech', 'Creative', 'Premium', 'Restaurant']

function QRStylePreview({ fg, bg, dotStyle, gradient }: { fg: string; bg: string; dotStyle: string; gradient?: boolean }) {
  const isRound = dotStyle === 'dots' || dotStyle === 'rounded' || dotStyle === 'extra-rounded' || dotStyle === 'classy-rounded'
  const r = isRound ? 2.5 : 0.5
  const dots: [number, number][] = []
  const pattern = [
    [0,0,1,0,0,0,1,0,0],[1,0,1,0,1,0,1,0,1],[0,1,0,0,0,1,0,1,0],
    [0,0,1,1,0,0,1,0,1],[1,0,0,0,1,0,0,1,0],[0,1,1,0,0,1,1,0,1],
    [0,0,0,1,0,1,0,0,0],[1,0,1,0,1,0,1,0,1],[0,1,0,0,0,1,0,1,0],
  ]
  pattern.forEach((row, y) => row.forEach((v, x) => { if (v) dots.push([x, y]) }))

  const gradId = `g${fg.replace('#','')}`

  return (
    <svg viewBox="0 0 48 48" width="52" height="52" className="block">
      <defs>
        {gradient && (
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={fg} />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        )}
      </defs>
      <rect width="48" height="48" fill={bg} rx="4" />
      {[[2,2],[30,2],[2,30]].map(([cx, cy], i) => (
        <g key={i}>
          <rect x={cx} y={cy} width={14} height={14} rx={isRound ? 3 : 1} fill={gradient ? `url(#${gradId})` : fg} />
          <rect x={cx+2} y={cy+2} width={10} height={10} rx={isRound ? 2 : 0.5} fill={bg} />
          <rect x={cx+4} y={cy+4} width={6} height={6} rx={isRound ? 1.5 : 0} fill={gradient ? `url(#${gradId})` : fg} />
        </g>
      ))}
      {dots.map(([dx, dy]) => (
        <rect key={`${dx}-${dy}`}
          x={18 + dx * 3.2} y={18 + dy * 3.2}
          width={2.4} height={2.4} rx={r}
          fill={gradient ? `url(#${gradId})` : fg}
          opacity={0.85}
        />
      ))}
    </svg>
  )
}

export default function TemplatesPage() {
  const [activeCat, setActiveCat] = useState('All')
  const [applied, setApplied]     = useState<string | null>(null)

  const filtered = activeCat === 'All' ? TEMPLATES : TEMPLATES.filter((t) => t.category === activeCat)

  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8">
        <section className="bg-white border-b border-gray-100 py-12 md:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
            <span className="chip mb-5">Templates</span>
            <h1 className="font-display text-4xl font-bold text-gray-900 mb-4">QR code style templates</h1>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-6">
              One-click presets for any brand or industry. Click a template to open the generator with that style pre-applied.
            </p>
            <Link href="/qr-code-generator" className="btn-primary gap-2 text-base px-6 py-3">
              Open generator →
            </Link>
          </div>
        </section>

        <section className="py-12 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {[
                { label: 'Solid presets',   count: '10+', icon: '🎨' },
                { label: 'Gradient presets', count: '5+', icon: '🌈' },
                { label: 'Dot styles',       count: '6',  icon: '⚫' },
                { label: 'Corner shapes',    count: '9',  icon: '◼'  },
              ].map(({ label, count, icon }) => (
                <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 text-center">
                  <div className="text-2xl mb-2">{icon}</div>
                  <p className="font-display text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-xs text-gray-500 mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Category filters — interactive */}
            <div className="flex gap-2 mb-6 flex-wrap">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveCat(c)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-all ${
                    activeCat === c
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Template grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filtered.map((t) => {
                const presetId = STYLE_PRESETS.find((p) => p.id === t.id)?.id
                const href = presetId
                  ? `/qr-code-generator?preset=${presetId}`
                  : '/qr-code-generator'

                return (
                  <Link
                    key={t.id}
                    href={href}
                    onClick={() => setApplied(t.id)}
                    className="group bg-white rounded-2xl border border-gray-100 hover:border-brand-300 shadow-soft hover:shadow-medium transition-all p-4 flex flex-col items-center gap-3 relative"
                  >
                    {applied === t.id && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                        <Check size={11} className="text-white" />
                      </div>
                    )}
                    <div className="w-[60px] h-[60px] rounded-xl flex items-center justify-center overflow-hidden border border-gray-100"
                      style={{ background: t.bg }}
                    >
                      <QRStylePreview fg={t.fg} bg={t.bg} dotStyle={t.dotStyle} gradient={t.gradient} />
                    </div>
                    <div className="text-center w-full">
                      <div className="flex items-center justify-center gap-1 mb-0.5">
                        <p className="text-xs font-semibold text-gray-700 group-hover:text-brand-600 transition-colors">{t.name}</p>

                      </div>
                      <p className="text-[10px] text-gray-400">{t.category}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
            <p className="text-center text-sm text-gray-400 mt-8">
              Click any template to open the generator with that style applied.{' '}
              <Link href="/qr-code-generator" className="text-brand-600 font-medium hover:underline">Open generator →</Link>
            </p>
          </div>
        </section>

        <section className="py-16 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-6 text-center">How to apply a template</h2>
            <div className="space-y-4">
              {[
                { step: '1', title: 'Browse the templates above', desc: 'Use the category filters to find a style that fits your brand or industry.' },
                { step: '2', title: 'Click to open with preset applied', desc: 'The generator opens in the Style tab with your chosen colors, dots, and corners already set.' },
                { step: '3', title: 'Enter your content', desc: 'Switch to the Content tab, pick your QR type (URL, Contact, Wi-Fi, etc.) and fill in your details.' },
                { step: '4', title: 'Fine-tune the style', desc: 'Upload your logo, add a CTA frame, tweak colors, or try a circular shape.' },
                { step: '5', title: 'Download in any format', desc: 'Export as PNG, SVG, or PDF. All formats are available directly from the Export tab.' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">{step}</div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                  </div>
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
