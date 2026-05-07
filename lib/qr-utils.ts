import type { QRType, QRStyleConfig, ScanSafetyResult } from '@/types'

export function buildQRContent(type: QRType, fields: Record<string, string>): string {
  switch (type) {
    case 'URL':
    case 'PDF':
    case 'Payment':
    case 'Menu':
    case 'App':
    case 'Social':
    case 'YouTube':
    case 'Review':
      return fields.url || 'https://example.com'

    case 'Text':
      return fields.text || ''

    case 'Coupon':
      return fields.coupon
        ? `https://example.com/coupon?code=${encodeURIComponent(fields.coupon)}`
        : 'COUPON'

    case 'WiFi': {
      const security = fields.security || 'WPA'
      const hidden = fields.hidden === 'true' ? 'true' : 'false'
      return `WIFI:T:${security};S:${fields.ssid || ''};P:${fields.password || ''};H:${hidden};;`
    }

    case 'vCard':
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${fields.lastName || ''};${fields.firstName || ''}`,
        `FN:${[fields.firstName, fields.lastName].filter(Boolean).join(' ') || fields.name || ''}`,
        fields.phone    ? `TEL;TYPE=CELL:${fields.phone}` : '',
        fields.email    ? `EMAIL:${fields.email}` : '',
        fields.company  ? `ORG:${fields.company}` : '',
        fields.title    ? `TITLE:${fields.title}` : '',
        fields.website  ? `URL:${fields.website}` : '',
        fields.address  ? `ADR:;;${fields.address};;;` : '',
        'END:VCARD',
      ].filter(Boolean).join('\n')

    case 'Email':
      return `mailto:${fields.email || ''}?subject=${encodeURIComponent(fields.subject || '')}&body=${encodeURIComponent(fields.body || '')}`

    case 'SMS':
      return `sms:${fields.phone || ''}${fields.message ? `?body=${encodeURIComponent(fields.message)}` : ''}`

    case 'Phone':
      return `tel:${fields.phone || ''}`

    case 'WhatsApp':
      return `https://wa.me/${(fields.phone || '').replace(/\D/g, '')}${fields.message ? `?text=${encodeURIComponent(fields.message)}` : ''}`

    case 'Location':
      if (fields.lat && fields.lng) {
        return `geo:${fields.lat},${fields.lng}`
      }
      return `https://maps.google.com/?q=${encodeURIComponent(fields.address || '')}`

    case 'Event':
      return [
        'BEGIN:VEVENT',
        `SUMMARY:${fields.title || ''}`,
        `DTSTART:${(fields.startDate || '').replace(/[-:T]/g, '').slice(0, 15)}`,
        `DTEND:${(fields.endDate || '').replace(/[-:T]/g, '').slice(0, 15)}`,
        fields.location    ? `LOCATION:${fields.location}` : '',
        fields.description ? `DESCRIPTION:${fields.description}` : '',
        'END:VEVENT',
      ].filter(Boolean).join('\n')

    case 'DigitalCard':
    case 'Audio':
    case 'ImageGallery':
    case 'LandingPage':
    case 'Feedback':
      return fields.url || 'https://example.com'

    case 'MeCard': {
      const name = [fields.lastName, fields.firstName].filter(Boolean).join(',') || fields.name || ''
      const parts = [`MECARD:N:${name}`]
      if (fields.phone)   parts.push(`TEL:${fields.phone}`)
      if (fields.email)   parts.push(`EMAIL:${fields.email}`)
      if (fields.url)     parts.push(`URL:${fields.url}`)
      if (fields.address) parts.push(`ADR:${fields.address}`)
      if (fields.note)    parts.push(`NOTE:${fields.note}`)
      return parts.join(';') + ';;'
    }

    default:
      return fields.url || fields.text || ''
  }
}

// Real-ish contrast check using hex to luminance
function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return null
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return [r, g, b]
}

function luminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

function contrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1)
  const rgb2 = hexToRgb(hex2)
  if (!rgb1 || !rgb2) return 1
  const l1 = luminance(...rgb1)
  const l2 = luminance(...rgb2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function checkScanSafety(style: QRStyleConfig, hasLogo: boolean): ScanSafetyResult {
  const issues: ScanSafetyResult['issues'] = []

  const ratio = contrastRatio(style.fgColor, style.bgColor)

  if (ratio < 3) {
    issues.push({
      level: 'error',
      message: `Low contrast (${ratio.toFixed(1)}:1). QR may not scan reliably.`,
    })
  } else if (ratio < 5) {
    issues.push({
      level: 'warning',
      message: `Moderate contrast (${ratio.toFixed(1)}:1). Works best on paper.`,
    })
  }

  if (hasLogo && style.logo.size > 0.35 && style.errorLevel !== 'H') {
    issues.push({
      level: 'warning',
      message: 'Logo is large. Switch to H error correction for reliability.',
    })
  }

  if (hasLogo && style.logo.size > 0.45) {
    issues.push({
      level: 'error',
      message: 'Logo covers too much of the QR code. Reduce to below 40%.',
    })
  }

  if (style.margin < 1) {
    issues.push({
      level: 'warning',
      message: 'Quiet zone too small. Add at least 1 module of padding.',
    })
  }

  const score = Math.max(0, 100 - issues.reduce((acc, i) => acc + (i.level === 'error' ? 40 : 15), 0))

  return {
    safe: issues.filter((i) => i.level === 'error').length === 0,
    score,
    issues,
  }
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a')
  link.download = `${filename}.png`
  link.href = canvas.toDataURL('image/png', 1.0)
  link.click()
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1.0))
}

export const DEFAULT_STYLE: QRStyleConfig = {
  dotStyle: 'square',
  cornerSquareStyle: 'square',
  cornerDotStyle: 'square',
  fgColor: '#0F172A',
  bgColor: '#FFFFFF',
  useGradient: false,
  gradient: {
    enabled: false,
    type: 'linear',
    rotation: 45,
    colorStops: [
      { offset: 0, color: '#4F46E5' },
      { offset: 1, color: '#0EA5E9' },
    ],
  },
  errorLevel: 'M',
  logo: {
    url: null,
    size: 0.3,
    margin: 5,
    hideBackgroundDots: true,
  },
  logoShape: 'square',
  frame: {
    enabled: false,
    style: 'rounded',
    text: 'Scan Me',
    textColor: '#FFFFFF',
    frameColor: '#4F46E5',
    fontSize: 14,
  },
  frameStyle: 'badge',
  margin: 2,
  clipShape: 'square',
}
