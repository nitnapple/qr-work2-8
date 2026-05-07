'use client'
import { useEffect, useRef, useState } from 'react'
import type { QRStyleConfig } from '@/types'

interface Props {
  data: string
  style: QRStyleConfig
  size?: number
  onReady?: () => void
  instanceRef?: React.MutableRefObject<unknown>
}

// For circular mode: scale the QR so its corners just touch the circle edge.
// A square inscribed in a circle of radius R has side = R * sqrt(2).
// We add a small inset (0.88) so there's a background margin and the corner
// finder patterns are never clipped.
const CIRCLE_INSET = 0.82

export default function QRPreview({ data, style, size = 260, onReady, instanceRef }: Props) {
  const outerRef    = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const qrRef       = useRef<unknown>(null)
  const [ready, setReady] = useState(false)

  const isCircle  = style.clipShape === 'circle'
  // Inner QR size: inscribed so all four corners stay inside the circle
  const innerSize = isCircle ? Math.round(size * CIRCLE_INSET) : size
  const offset    = isCircle ? Math.round((size - innerSize) / 2) : 0

  useEffect(() => {
    if (!containerRef.current || !data) return

    const buildOptions = () => {
      const dotsGradient = style.useGradient && style.gradient.colorStops?.length >= 2
        ? {
            type: style.gradient.type as 'linear' | 'radial',
            rotation: (style.gradient.rotation * Math.PI) / 180,
            colorStops: style.gradient.colorStops,
          }
        : undefined

      return {
        width: innerSize,
        height: innerSize,
        data: data || 'https://qr-maker.dev',
        margin: style.margin,
        qrOptions: { errorCorrectionLevel: style.errorLevel },
        dotsOptions: {
          type: style.dotStyle,
          ...(dotsGradient ? { gradient: dotsGradient } : { color: style.fgColor }),
        },
        cornersSquareOptions: { type: style.cornerSquareStyle, color: style.fgColor },
        cornersDotOptions:    { type: style.cornerDotStyle,   color: style.fgColor },
        backgroundOptions:    { color: style.bgColor },
        ...(style.logo.url
          ? {
              image: style.logo.url,
              imageOptions: {
                crossOrigin: 'anonymous',
                margin: style.logo.margin,
                imageSize: style.logo.size,
                hideBackgroundDots: style.logo.hideBackgroundDots,
              },
            }
          : {}),
      }
    }

    let cancelled = false

    import('qr-code-styling').then((mod) => {
      if (cancelled || !containerRef.current) return
      const QRCodeStyling = mod.default

      if (!qrRef.current) {
        const instance = new QRCodeStyling(buildOptions())
        qrRef.current = instance
        if (instanceRef) instanceRef.current = instance
        containerRef.current.innerHTML = ''
        instance.append(containerRef.current)
        setReady(true)
        onReady?.()
      } else {
        ;(qrRef.current as unknown as { update: (opts: unknown) => void }).update(buildOptions())
        if (instanceRef) instanceRef.current = qrRef.current
        setReady(true)
        onReady?.()
      }
    })

    return () => { cancelled = true }
  }, [data, style, size, innerSize, onReady, instanceRef])

  return (
    <div
      ref={outerRef}
      className="relative"
      style={{
        width: size,
        height: size,
        borderRadius: isCircle ? '50%' : undefined,
        overflow: isCircle ? 'hidden' : undefined,
        background: isCircle ? style.bgColor : undefined,
        flexShrink: 0,
      }}
    >
      {/* QR centered inside the circle — never clipped */}
      <div
        ref={containerRef}
        className="transition-opacity duration-200"
        style={{
          opacity: ready ? 1 : 0.5,
          position: isCircle ? 'absolute' : undefined,
          top: isCircle ? offset : undefined,
          left: isCircle ? offset : undefined,
          width: innerSize,
          height: innerSize,
        }}
      />
      {!ready && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-gray-50 rounded-lg"
          style={{ width: size, height: size }}
        >
          <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  )
}
