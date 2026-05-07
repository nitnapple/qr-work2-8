'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FAQ_ITEMS } from '@/lib/constants'

export default function FAQSection({ limit }: { limit?: number }) {
  const [open, setOpen] = useState<number | null>(null)
  const items = limit ? FAQ_ITEMS.slice(0, limit) : FAQ_ITEMS

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  return (
    <section className="py-16 md:py-24 bg-white" id="faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="chip mb-4">FAQ</span>
          <h2 className="section-title mb-3">Common questions</h2>
          <p className="section-subtitle">Everything you need to know about QR Maker.</p>
        </div>

        <div className="space-y-2">
          {items.map(({ q, a }, i) => (
            <div
              key={i}
              className="border border-gray-100 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-3 p-4 text-left bg-white hover:bg-gray-50 transition-colors"
                aria-expanded={open === i}
              >
                <span className="font-medium text-gray-800 text-sm leading-relaxed">{q}</span>
                <ChevronDown
                  size={16}
                  className={`flex-shrink-0 text-gray-400 transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`}
                />
              </button>
              {open === i && (
                <div className="px-4 pb-4 text-sm text-gray-500 leading-relaxed border-t border-gray-50 pt-3 animate-fade-in">
                  {a}
                </div>
              )}
            </div>
          ))}
        </div>

        {limit && FAQ_ITEMS.length > limit && (
          <div className="text-center mt-6">
            <a href="/faq" className="btn-secondary">View all FAQs</a>
          </div>
        )}
      </div>
    </section>
  )
}
