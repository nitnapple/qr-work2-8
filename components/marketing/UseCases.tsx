import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { USE_CASES } from '@/lib/constants'

export default function UseCases() {
  return (
    <section className="py-16 md:py-24 bg-gray-50" id="use-cases">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="chip mb-4">Use cases</span>
          <h2 className="section-title mb-4">Built for every US business</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Whether you run a restaurant in Miami or a real estate office in Austin — QR Maker has a workflow for you.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {USE_CASES.map(({ title, description, icon, slug, color }) => (
            <Link
              key={title}
              href={`/qr-code-generator/${slug}`}
              className={`group flex flex-col gap-3 p-5 rounded-2xl border bg-white hover:shadow-medium transition-all duration-200 ${color}`}
            >
              <span className="text-3xl" aria-hidden="true">{icon}</span>
              <div>
                <h3 className="font-display font-semibold text-gray-900 mb-1 group-hover:text-brand-600 transition-colors">
                  {title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
              </div>
              <div className="flex items-center gap-1 text-sm text-brand-600 font-medium mt-auto">
                Learn more <ArrowRight size={14} />
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link href="/use-cases" className="btn-secondary">
            View all use cases
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
