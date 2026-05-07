'use client'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'

const WORDS = [
  { text: 'everyone',  gradient: 'from-indigo-500 to-purple-600' },
  { text: 'students',  gradient: 'from-emerald-500 to-teal-600' },
  { text: 'everyone',  gradient: 'from-rose-500 to-orange-500' },
]

export default function Hero() {
  const [index, setIndex] = useState(0)
  const [animState, setAnimState] = useState<'visible' | 'exit' | 'enter'>('visible')

  useEffect(() => {
    const cycle = setInterval(() => {
      // Start exit animation
      setAnimState('exit')
      setTimeout(() => {
        setIndex((i) => (i + 1) % WORDS.length)
        setAnimState('enter')
        setTimeout(() => setAnimState('visible'), 350)
      }, 350)
    }, 2000)
    return () => clearInterval(cycle)
  }, [])

  const word = WORDS[index]

  const wordStyle =
    animState === 'exit'
      ? 'opacity-0 translate-y-3 blur-sm'
      : animState === 'enter'
      ? 'opacity-0 -translate-y-3 blur-sm'
      : 'opacity-100 translate-y-0 blur-0'

  return (
    <section className="relative overflow-hidden bg-white pb-16 pt-12 md:pb-24 md:pt-20">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-purple-50 opacity-60 pointer-events-none" aria-hidden="true" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-100 rounded-full blur-3xl opacity-30 pointer-events-none" aria-hidden="true" />
      <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-purple-100 rounded-full blur-3xl opacity-20 pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center mb-10">
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 leading-[1.1] mb-5 max-w-3xl animate-slide-up">
            The best QR code<br className="hidden sm:block" />
            <span className="inline-flex items-center">
              &nbsp;generator for&nbsp;
              <span
                className={`inline-block bg-gradient-to-r bg-clip-text text-transparent transition-all duration-300 ease-in-out ${word.gradient} ${wordStyle}`}
                style={{ minWidth: '7ch' }}
              >
                {word.text}
              </span>
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-500 leading-relaxed max-w-2xl mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Create beautiful, scannable QR codes in seconds. Dynamic codes with analytics for restaurants, real estate, events, and marketing campaigns.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href="/qr-code-generator" className="btn-primary text-base px-7 py-3.5 gap-2.5">
              Create your free QR code
              <ArrowRight size={18} />
            </Link>
            <Link href="/pricing" className="btn-secondary text-base px-7 py-3.5">
              All features included, completely free
            </Link>
          </div>

          <p className="text-xs text-gray-400 mt-3 animate-fade-in">No credit card required · All features free</p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {[
            '🎨 Custom colors & logos',
            '📊 Scan analytics',
            '✏️ Editable destinations',
            '📱 Mobile-first',
            '🖨 Print-ready exports',
            '⚡ Instant preview',
          ].map((f) => (
            <span key={f} className="px-4 py-2 bg-white border border-gray-100 rounded-full text-sm text-gray-600 shadow-soft">
              {f}
            </span>
          ))}
        </div>

        {/* Mock QR preview grid */}
        <div className="flex justify-center gap-4 flex-wrap">
          {[
            { bg: '#FFFFFF', fg: '#0F172A', label: 'Minimal' },
            { bg: '#EEF2FF', fg: '#4F46E5', label: 'Brand' },
            { bg: '#FFF7ED', fg: '#B91C1C', label: 'Restaurant' },
            { bg: '#F0FDF4', fg: '#15803D', label: 'Nature' },
          ].map(({ bg, fg, label }) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <div
                className="w-20 h-20 rounded-xl border border-gray-100 shadow-soft flex items-center justify-center overflow-hidden"
                style={{ background: bg }}
                aria-label={`${label} QR code style`}
              >
                <svg viewBox="0 0 48 48" width="60" height="60" fill={fg}>
                  <rect x="2" y="2" width="16" height="16" rx="2"/>
                  <rect x="30" y="2" width="16" height="16" rx="2"/>
                  <rect x="2" y="30" width="16" height="16" rx="2"/>
                  <rect x="5" y="5" width="10" height="10" rx="1" fill={bg}/>
                  <rect x="33" y="5" width="10" height="10" rx="1" fill={bg}/>
                  <rect x="5" y="33" width="10" height="10" rx="1" fill={bg}/>
                  <rect x="25" y="25" width="4" height="4" rx="0.5"/>
                  <rect x="31" y="25" width="4" height="4" rx="0.5"/>
                  <rect x="37" y="25" width="4" height="4" rx="0.5"/>
                  <rect x="25" y="31" width="4" height="4" rx="0.5"/>
                  <rect x="37" y="31" width="4" height="4" rx="0.5"/>
                  <rect x="25" y="37" width="4" height="4" rx="0.5"/>
                  <rect x="31" y="37" width="4" height="4" rx="0.5"/>
                  <rect x="37" y="37" width="4" height="4" rx="0.5"/>
                </svg>
              </div>
              <span className="text-xs text-gray-400 font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
