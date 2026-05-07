"use client"
import { Check } from 'lucide-react'
import { PRICING_PLANS } from '@/lib/constants'
import Link from 'next/link'

export default function PricingSection() {
  return (
    <section className="py-16 md:py-24 bg-gray-50" id="pricing">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="chip mb-4">Pricing</span>
          <h2 className="section-title mb-4">Free for everyone</h2>
          <p className="section-subtitle max-w-xl mx-auto">
            No credit card. No paid tiers. Sign up and start creating QR codes instantly.
          </p>
        </div>

        <div className="max-w-md mx-auto">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className="bg-white rounded-2xl border-2 border-brand-600 shadow-brand p-8 flex flex-col"
            >
              <div className="mb-6">
                <h3 className="font-display font-bold text-lg text-gray-900 mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-display font-bold text-gray-900">Free</span>
                </div>
                <p className="text-sm text-gray-500 mt-2 leading-relaxed">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li key={f.text} className="flex items-center gap-2.5 text-sm">
                    <span className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Check size={9} className="text-emerald-600 stroke-[2.5]" />
                    </span>
                    <span className="text-gray-700">{f.text}</span>
                  </li>
                ))}
              </ul>

              <Link href="/signup" className="btn-primary justify-center py-3 block text-center">
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Questions? <a href="/contact" className="text-brand-600 hover:underline">Contact us</a>.
        </p>
      </div>
    </section>
  )
}
