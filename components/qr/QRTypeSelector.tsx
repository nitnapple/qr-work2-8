'use client'
import { useRef, useState } from 'react'
import type { QRType } from '@/types'
import { QR_TYPES } from '@/lib/constants'

interface Props {
  active: QRType
  onChange: (type: QRType) => void
}

const CATEGORIES = [
  { key: 'all',      label: 'All' },
  { key: 'basic',    label: 'Basic' },
  { key: 'advanced', label: 'Advanced' },
  { key: 'social',   label: 'Social' },
] as const

type CategoryKey = typeof CATEGORIES[number]['key']

export default function QRTypeSelector({ active, onChange }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [cat, setCat] = useState<CategoryKey>('all')

  const filtered = cat === 'all' ? QR_TYPES : QR_TYPES.filter((t) => t.category === cat)

  return (
    <div className="mb-4">
      {/* Category pills */}
      <div className="flex gap-1.5 mb-3">
        {CATEGORIES.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setCat(key)}
            className={`px-3 py-1 text-xs font-medium rounded-full border transition-all ${
              cat === key
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Type scroll */}
      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto scrollbar-hide pb-1"
        role="tablist"
        aria-label="QR code type"
      >
        {filtered.map(({ type, label, icon, description }) => (
          <button
            key={type}
            role="tab"
            aria-selected={active === type}
            onClick={() => onChange(type)}
            title={description}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border transition-all duration-150 ${
              active === type
                ? 'bg-brand-600 border-brand-600 text-white shadow-brand'
                : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300 hover:text-brand-600'
            }`}
          >
            <span className="text-[14px] leading-none" aria-hidden="true">{icon}</span>
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
