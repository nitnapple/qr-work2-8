export type QRType =
  | 'URL'
  | 'Text'
  | 'WiFi'
  | 'vCard'
  | 'Email'
  | 'SMS'
  | 'Phone'
  | 'WhatsApp'
  | 'Location'
  | 'Event'
  | 'PDF'
  | 'Payment'
  | 'Menu'
  | 'App'
  | 'Social'
  | 'Coupon'
  | 'Review'
  | 'YouTube'
  | 'DigitalCard'
  | 'Audio'
  | 'ImageGallery'
  | 'LandingPage'
  | 'MeCard'
  | 'Feedback'

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'

export type DotStyle = 'square' | 'rounded' | 'dots' | 'classy' | 'classy-rounded' | 'extra-rounded'
export type CornerSquareStyle = 'square' | 'dot' | 'extra-rounded'
export type CornerDotStyle = 'square' | 'dot'

export type ExportFormat = 'png' | 'svg' | 'pdf'
export type BillingCycle = 'monthly' | 'annual'

export interface GradientColorStop {
  offset: number
  color: string
}

export interface GradientConfig {
  enabled: boolean
  type: 'linear' | 'radial'
  rotation: number
  colorStops: GradientColorStop[]
}

export interface FrameConfig {
  enabled: boolean
  style: 'simple' | 'rounded' | 'badge' | 'minimal'
  text: string
  textColor: string
  frameColor: string
  fontSize: number
}

export interface LogoConfig {
  url: string | null
  size: number
  margin: number
  hideBackgroundDots: boolean
}

export type ClipShape = 'square' | 'circle'
export type LogoShape = 'square' | 'circle'

export interface QRStyleConfig {
  dotStyle: DotStyle
  cornerSquareStyle: CornerSquareStyle
  cornerDotStyle: CornerDotStyle
  fgColor: string
  bgColor: string
  useGradient: boolean
  gradient: GradientConfig
  errorLevel: ErrorCorrectionLevel
  logo: LogoConfig
  logoShape: LogoShape
  frame: FrameConfig
  frameStyle: 'badge' | 'rounded-border' | 'minimal' | 'bubble'
  margin: number
  clipShape: ClipShape
}

export interface StylePreset {
  id: string
  name: string
  emoji: string
  fgColor: string
  bgColor: string
  dotStyle: DotStyle
  cornerSquareStyle: CornerSquareStyle
  cornerDotStyle: CornerDotStyle
  useGradient?: boolean
  gradient?: Partial<GradientConfig>
}

export interface QRTypeDefinition {
  type: QRType
  label: string
  icon: string
  placeholder: string
  description: string
  seoSlug?: string
  category: 'basic' | 'advanced' | 'social'
}

export interface PricingPlan {
  id: string
  name: string
  monthlyPrice: number
  annualPrice: number
  description: string
  features: { text: string; included: boolean }[]
  cta: string
  featured?: boolean
}

export interface Testimonial {
  quote: string
  name: string
  role: string
  company: string
  location: string
  initials: string
  color: string
  rating: number
}

export interface UseCase {
  title: string
  description: string
  icon: string
  slug: string
  color: string
}

export interface ScanSafetyResult {
  safe: boolean
  score: number
  issues: { level: 'warning' | 'error'; message: string }[]
}
