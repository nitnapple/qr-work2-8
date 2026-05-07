import { Star } from 'lucide-react'
import { TESTIMONIALS } from '@/lib/constants'

export default function Testimonials() {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="chip mb-4">Testimonials</span>
          <h2 className="section-title mb-4">Trusted by US businesses</h2>
          <p className="section-subtitle">From local restaurants to national agencies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card p-6 flex flex-col gap-4">
              <div className="flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-gray-700 leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3 pt-2 border-t border-gray-50">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${t.color}`}>
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.role}, {t.company} — {t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust strip */}
        <div className="flex flex-wrap justify-center gap-3 mt-10">
          {[
            '✅ SOC 2 ready',
            '✅ CCPA compliant',
            '✅ 99.9% uptime SLA',
            '✅ SSL secured',
            '✅ No ads, ever',
            '✅ US-based support',
          ].map((t) => (
            <span key={t} className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-sm text-gray-600">
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
