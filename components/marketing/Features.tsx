import { Zap, BarChart3, Pen, Shield, Smartphone, Globe, Palette, Image, Type } from 'lucide-react'

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant live preview',
    description: 'QR code updates as you type — zero lag, no page reload, always ready to download.',
    color: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    icon: Palette,
    title: 'Deep visual customization',
    description: '6 dot styles, 3 corner styles, gradient colors, 10 style presets, and full color control.',
    color: 'bg-brand-50 text-brand-600 border-brand-100',
  },
  {
    icon: Image,
    title: 'Logo embedding',
    description: 'Upload your logo with automatic safe-zone detection to preserve scan reliability.',
    color: 'bg-purple-50 text-purple-600 border-purple-100',
  },
  {
    icon: Type,
    title: 'Frame & call-to-action',
    description: 'Add "Scan Me", "Order Now", "View Menu", or custom CTA text to drive more scans.',
    color: 'bg-sky-50 text-sky-600 border-sky-100',
  },
  {
    icon: Pen,
    title: 'Dynamic QR codes',
    description: 'Edit the destination URL at any time after printing. Update menus, prices, and links instantly.',
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    icon: BarChart3,
    title: 'Scan analytics',
    description: 'Track total scans, unique visitors, device types, US states, cities, and daily trends.',
    color: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    icon: Shield,
    title: 'Scan safety system',
    description: 'Real-time WCAG contrast checking, logo size warnings, and quiet zone validation before download.',
    color: 'bg-teal-50 text-teal-600 border-teal-100',
  },
  {
    icon: Smartphone,
    title: 'Mobile-first',
    description: 'The full platform works perfectly on phone. Create, style, and download without a desktop.',
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    icon: Globe,
    title: '18 QR types',
    description: 'URL, Wi-Fi, vCard, email, SMS, WhatsApp, location, event, PDF, payment, menu, coupon, and more.',
    color: 'bg-orange-50 text-orange-600 border-orange-100',
  },
]

export default function Features() {
  return (
    <section className="py-16 md:py-24 bg-white" id="features">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <span className="chip mb-4">Features</span>
          <h2 className="section-title mb-4">Everything you need to grow with QR</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            From simple static codes to powerful dynamic campaigns — QR Maker has the tools US businesses rely on.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, description, color }) => (
            <div key={title} className="card p-6 hover:shadow-medium transition-shadow duration-200">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${color}`}>
                <Icon size={18} />
              </div>
              <h3 className="font-display font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
