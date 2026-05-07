import type {
  QRTypeDefinition, PricingPlan, Testimonial, UseCase, StylePreset
} from '@/types'

export const QR_TYPES: QRTypeDefinition[] = [
  // Basic
  { type: 'URL',       label: 'URL',       icon: '🔗', placeholder: 'https://yourwebsite.com',    description: 'Link to any website',        category: 'basic',    seoSlug: 'url' },
  { type: 'Text',      label: 'Text',      icon: '✏️', placeholder: 'Enter your text message…',  description: 'Plain text message',          category: 'basic' },
  { type: 'Phone',     label: 'Phone',     icon: '📞', placeholder: '+1 (555) 000-0000',          description: 'One-tap calling',             category: 'basic' },
  { type: 'Email',     label: 'Email',     icon: '✉️', placeholder: 'you@example.com',            description: 'Pre-compose an email',        category: 'basic' },
  { type: 'SMS',       label: 'SMS',       icon: '💬', placeholder: '+1 (555) 000-0000',          description: 'Pre-filled text message',     category: 'basic' },
  { type: 'WiFi',      label: 'Wi-Fi',     icon: '📶', placeholder: 'Network name (SSID)',        description: 'Connect guests to Wi-Fi',     category: 'basic',    seoSlug: 'wifi' },
  { type: 'Location',  label: 'Location',  icon: '📍', placeholder: '123 Main St, New York, NY', description: 'Open in Maps',                category: 'basic',    seoSlug: 'location' },
  // Business
  { type: 'vCard',     label: 'Contact',   icon: '👤', placeholder: 'Full name',                  description: 'Digital business card',       category: 'advanced', seoSlug: 'vcard' },
  { type: 'Menu',      label: 'Menu',      icon: '🍽',  placeholder: 'https://your.menu/link',    description: 'Restaurant digital menu',     category: 'advanced', seoSlug: 'restaurant-menu' },
  { type: 'PDF',       label: 'PDF',       icon: '📄', placeholder: 'https://docs.example.com/file.pdf', description: 'Link to a PDF document', category: 'advanced', seoSlug: 'pdf' },
  { type: 'Payment',   label: 'Payment',   icon: '💳', placeholder: 'https://checkout.stripe.com/…',  description: 'Accept payments',        category: 'advanced', seoSlug: 'payment' },
  { type: 'Event',     label: 'Event',     icon: '📅', placeholder: 'Event name',                 description: 'Calendar invite',             category: 'advanced', seoSlug: 'event' },
  { type: 'Coupon',    label: 'Coupon',    icon: '🎟', placeholder: 'SAVE20',                     description: 'Promo code or offer',         category: 'advanced' },
  { type: 'Review',    label: 'Review',    icon: '⭐', placeholder: 'https://g.page/r/…',         description: 'Collect reviews',             category: 'advanced' },
  { type: 'App',       label: 'App',       icon: '📱', placeholder: 'App Store or Play Store URL', description: 'App download link',          category: 'advanced' },
  // Social
  { type: 'WhatsApp',  label: 'WhatsApp',  icon: '💚', placeholder: '+1 (555) 000-0000',          description: 'Open a WhatsApp chat',        category: 'social' },
  { type: 'Social',    label: 'Social',    icon: '🌐', placeholder: 'https://instagram.com/you',  description: 'Social media profile',        category: 'social' },
  { type: 'YouTube',   label: 'YouTube',   icon: '▶️', placeholder: 'https://youtube.com/watch?v=…', description: 'YouTube video or channel', category: 'social' },
  // Extra types
  { type: 'DigitalCard',  label: 'Digital Card',  icon: '🪪', placeholder: 'https://mycard.example.com',   description: 'URL to your digital business card page',      category: 'advanced' },
  { type: 'Audio',        label: 'Audio',          icon: '🎵', placeholder: 'https://open.spotify.com/…',  description: 'Link to audio, music, or podcast',            category: 'basic' },
  { type: 'ImageGallery', label: 'Gallery',        icon: '🖼', placeholder: 'https://photos.example.com',  description: 'Open a swipeable image gallery',               category: 'advanced' },
  { type: 'LandingPage',  label: 'Landing Page',   icon: '🚀', placeholder: 'https://youroffer.com',        description: 'Mobile landing page with links & media',       category: 'advanced' },
  { type: 'MeCard',       label: 'MeCard',         icon: '📇', placeholder: 'Full name',                   description: 'MeCard contact — saves instantly to phone',    category: 'advanced' },
  { type: 'Feedback',     label: 'Feedback',       icon: '📝', placeholder: 'https://forms.example.com',   description: 'Survey, rating, or feedback form',             category: 'advanced' },
]

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'classic',
    name: 'Classic',
    emoji: '⬛',
    fgColor: '#0F172A',
    bgColor: '#FFFFFF',
    dotStyle: 'square',
    cornerSquareStyle: 'square',
    cornerDotStyle: 'square',
  },
  {
    id: 'rounded',
    name: 'Rounded',
    emoji: '🔵',
    fgColor: '#1D4ED8',
    bgColor: '#EFF6FF',
    dotStyle: 'rounded',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'dot',
  },
  {
    id: 'dots',
    name: 'Dots',
    emoji: '🟣',
    fgColor: '#7C3AED',
    bgColor: '#F5F3FF',
    dotStyle: 'dots',
    cornerSquareStyle: 'dot',
    cornerDotStyle: 'dot',
  },
  {
    id: 'classy',
    name: 'Classy',
    emoji: '🟤',
    fgColor: '#78350F',
    bgColor: '#FFFBEB',
    dotStyle: 'classy',
    cornerSquareStyle: 'square',
    cornerDotStyle: 'square',
  },
  {
    id: 'brand',
    name: 'Brand',
    emoji: '🟦',
    fgColor: '#4F46E5',
    bgColor: '#EEF2FF',
    dotStyle: 'extra-rounded',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'dot',
  },
  {
    id: 'emerald',
    name: 'Forest',
    emoji: '🟢',
    fgColor: '#065F46',
    bgColor: '#ECFDF5',
    dotStyle: 'rounded',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'dot',
  },
  {
    id: 'rose',
    name: 'Rose',
    emoji: '🔴',
    fgColor: '#9F1239',
    bgColor: '#FFF1F2',
    dotStyle: 'dots',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'dot',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    emoji: '🌙',
    fgColor: '#E0E7FF',
    bgColor: '#1E1B4B',
    dotStyle: 'rounded',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'dot',
  },
  {
    id: 'gradient-ocean',
    name: 'Ocean',
    emoji: '🌊',
    fgColor: '#0EA5E9',
    bgColor: '#F0F9FF',
    dotStyle: 'dots',
    cornerSquareStyle: 'dot',
    cornerDotStyle: 'dot',
    useGradient: true,
    gradient: {
      type: 'linear',
      rotation: 45,
      colorStops: [
        { offset: 0, color: '#0EA5E9' },
        { offset: 1, color: '#6366F1' },
      ],
    },
  },
  {
    id: 'gradient-sunset',
    name: 'Sunset',
    emoji: '🌅',
    fgColor: '#EA580C',
    bgColor: '#FFF7ED',
    dotStyle: 'rounded',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'dot',
    useGradient: true,
    gradient: {
      type: 'linear',
      rotation: 135,
      colorStops: [
        { offset: 0, color: '#EA580C' },
        { offset: 1, color: '#DB2777' },
      ],
    },
  },
]

export const FG_COLORS = [
  { value: '#0F172A', label: 'Slate' },
  { value: '#1D4ED8', label: 'Blue' },
  { value: '#4F46E5', label: 'Indigo' },
  { value: '#7C3AED', label: 'Purple' },
  { value: '#0F766E', label: 'Teal' },
  { value: '#15803D', label: 'Green' },
  { value: '#B91C1C', label: 'Red' },
  { value: '#B45309', label: 'Amber' },
  { value: '#9F1239', label: 'Rose' },
  { value: '#000000', label: 'Black' },
]

export const BG_COLORS = [
  { value: '#FFFFFF', label: 'White' },
  { value: '#EEF2FF', label: 'Indigo tint' },
  { value: '#F0FDF4', label: 'Green tint' },
  { value: '#FFF7ED', label: 'Orange tint' },
  { value: '#F0F9FF', label: 'Sky tint' },
  { value: '#FDF4FF', label: 'Purple tint' },
  { value: '#ECFDF5', label: 'Emerald tint' },
  { value: '#FFF1F2', label: 'Rose tint' },
  { value: '#1E1B4B', label: 'Dark Indigo' },
  { value: '#0C1629', label: 'Navy' },
]

export const CTA_PRESETS = [
  'Scan Me',
  'Scan to Order',
  'View Menu',
  'Get Directions',
  'Learn More',
  'Visit Website',
  'Pay Now',
  'Download App',
  'Watch Video',
  'Connect on Wi-Fi',
  'Get the Deal',
  'Leave a Review',
]

export const DOT_STYLES = [
  { value: 'square',          label: 'Square',   preview: '▪' },
  { value: 'rounded',         label: 'Rounded',  preview: '🔲' },
  { value: 'dots',            label: 'Dots',     preview: '⚫' },
  { value: 'classy',          label: 'Classy',   preview: '◆' },
  { value: 'classy-rounded',  label: 'Soft',     preview: '◉' },
  { value: 'extra-rounded',   label: 'Pill',     preview: '⬟' },
] as const

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    description: 'Everything you need — completely free.',
    features: [
      { text: '5 dynamic QR codes', included: true },
      { text: 'PNG & SVG download', included: true },
      { text: 'Color & style customization', included: true },
      { text: 'All QR code types', included: true },
      { text: 'Analytics dashboard', included: true },
      { text: 'Edit destination anytime', included: true },
      { text: 'Logo upload', included: true },
      { text: 'All style templates', included: true },
    ],
    cta: 'Get started free',
  },
]

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: "We put QR codes on every table and our digital menu went from 0 to 800 scans in a week. The analytics show us exactly when guests are browsing — incredibly useful.",
    name: 'Maria K.',
    role: 'Owner',
    company: 'Coastal Bistro',
    location: 'Miami, FL',
    initials: 'MK',
    color: 'bg-indigo-100 text-indigo-700',
    rating: 5,
  },
  {
    quote: "Our real estate team puts dynamic QR codes on every listing sign. When a price changes, we update the link instantly — no reprinting, no waste.",
    name: 'James R.',
    role: 'Broker',
    company: 'Summit Realty',
    location: 'Austin, TX',
    initials: 'JR',
    color: 'bg-emerald-100 text-emerald-700',
    rating: 5,
  },
  {
    quote: "We run QR campaigns for 12 different brands. The team workspace and role controls save us hours every week. Best QR platform we've tried.",
    name: 'Priya S.',
    role: 'Head of Marketing',
    company: 'Apex Agency',
    location: 'New York, NY',
    initials: 'PS',
    color: 'bg-purple-100 text-purple-700',
    rating: 5,
  },
]

export const USE_CASES: UseCase[] = [
  { title: 'Restaurants', description: 'Contactless menus, Wi-Fi login, review collection, and loyalty programs.', icon: '🍽', slug: 'restaurant-menu', color: 'bg-orange-50 border-orange-100' },
  { title: 'Real Estate', description: 'Property listings, virtual tours, agent contact cards, and open house sign-ins.', icon: '🏡', slug: 'real-estate', color: 'bg-emerald-50 border-emerald-100' },
  { title: 'Events', description: 'Ticket scanning, event schedules, speaker bios, and networking cards.', icon: '🎪', slug: 'event', color: 'bg-purple-50 border-purple-100' },
  { title: 'Business Cards', description: 'Digital contact cards that update without reprinting a single card.', icon: '💼', slug: 'business-card', color: 'bg-blue-50 border-blue-100' },
  { title: 'Product Packaging', description: 'Product info, warranties, reorder links, and customer reviews.', icon: '📦', slug: 'pdf', color: 'bg-amber-50 border-amber-100' },
  { title: 'Marketing Campaigns', description: 'Track campaigns across print, OOH, and in-store with scan analytics.', icon: '📊', slug: 'url', color: 'bg-indigo-50 border-indigo-100' },
]

export const FAQ_ITEMS = [
  {
    q: 'What is the difference between a static and dynamic QR code?',
    a: 'A static QR code encodes the destination directly — once printed, it cannot be changed. A dynamic QR code uses a short redirect URL, so you can update the destination at any time without reprinting. Dynamic codes also support scan analytics.',
  },
  {
    q: 'Are QR codes created on QR Maker free forever?',
    a: 'Yes — all QR codes you create never expire and are yours to keep forever.',
  },
  {
    q: 'What file formats can I export?',
    a: 'You can download your QR codes as PNG and SVG files at no cost.',
  },
  {
    q: 'Can I add my logo to a QR code?',
    a: 'Yes. Logo upload is available for all users. We automatically apply safe zone protection so your logo never compromises scan reliability. We recommend using the H (30%) error correction level when adding a logo.',
  },
  {
    q: 'Will my QR code scan on all smartphones?',
    a: 'Yes. QR codes generated on QR Maker follow the ISO 18004 standard and scan on all modern smartphones — including iPhone (iOS 11+) and Android — using the built-in camera app. No third-party app is needed.',
  },
  {
    q: 'What analytics are included with dynamic QR codes?',
    a: 'Dynamic QR codes include total scans, unique scans, daily/weekly trends, device type, browser, operating system, country, city, and time-of-day breakdowns.',
  },


]
