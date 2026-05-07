'use client'
import { useRef, useState } from 'react'
import QRPreview from '@/components/qr/QRPreview'
import { DEFAULT_STYLE } from '@/lib/qr-utils'
import type { QRStyleConfig } from '@/types'
import { Download, ChevronDown } from 'lucide-react'

interface StyleConfig {
  fgColor?: string
  bgColor?: string
  dotStyle?: string
  cornerSquareStyle?: string
  cornerDotStyle?: string
  gradient?: unknown
  logoUrl?: string | null
  logoSize?: number
  frame?: unknown
  frameStyle?: string
  clipShape?: string
}

interface Props {
  content: string
  color?: string
  styleConfig?: StyleConfig | null
  size?: number
  showDownload?: boolean
  qrName?: string
}

export default function QRCard({ content, color, styleConfig, size = 160, showDownload = false, qrName = 'qr-code' }: Props) {
  const instanceRef = useRef<unknown>(null)
  const [downloading, setDownloading] = useState(false)
  const [menu, setMenu] = useState(false)

  // Build style from saved styleConfig — this ensures dashboard matches generator
  const style: QRStyleConfig = styleConfig ? {
    ...DEFAULT_STYLE,
    fgColor:             styleConfig.fgColor     || DEFAULT_STYLE.fgColor,
    bgColor:             styleConfig.bgColor     || DEFAULT_STYLE.bgColor,
    dotStyle:            (styleConfig.dotStyle   || DEFAULT_STYLE.dotStyle)  as QRStyleConfig['dotStyle'],
    cornerSquareStyle:   (styleConfig.cornerSquareStyle || DEFAULT_STYLE.cornerSquareStyle) as QRStyleConfig['cornerSquareStyle'],
    cornerDotStyle:      (styleConfig.cornerDotStyle    || DEFAULT_STYLE.cornerDotStyle)    as QRStyleConfig['cornerDotStyle'],
    gradient:            (styleConfig.gradient   || DEFAULT_STYLE.gradient)  as QRStyleConfig['gradient'],
    clipShape:           (styleConfig.clipShape  || DEFAULT_STYLE.clipShape) as QRStyleConfig['clipShape'],
    frameStyle:          (styleConfig.frameStyle || DEFAULT_STYLE.frameStyle) as QRStyleConfig['frameStyle'],
    frame:               (styleConfig.frame      || DEFAULT_STYLE.frame)     as QRStyleConfig['frame'],
    logo: {
      ...DEFAULT_STYLE.logo,
      url:  styleConfig.logoUrl  || '',
      size: styleConfig.logoSize || DEFAULT_STYLE.logo.size,
    },
  } : {
    ...DEFAULT_STYLE,
    fgColor: color || DEFAULT_STYLE.fgColor,
  }

  const download = async (type: 'png' | 'svg' | 'pdf') => {
    setDownloading(true)
    setMenu(false)
    try {
      const inst = instanceRef.current as {
        download: (opts: { name: string; extension: string }) => Promise<void>
      } | null
      if (!inst) return

      if (type === 'pdf') {
        const { jsPDF } = await import('jspdf')
        const { default: QRCodeStyling } = await import('qr-code-styling')
        const hi = new QRCodeStyling({ ...(style as unknown as Record<string, unknown>), width: 1024, height: 1024, data: content })
        const blob = await hi.getRawData('png')
        if (!blob) return
        const url = URL.createObjectURL(blob as Blob)
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = 1024; canvas.height = 1024
          canvas.getContext('2d')?.drawImage(img, 0, 0)
          const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
          const pw = pdf.internal.pageSize.getWidth()
          const ph = pdf.internal.pageSize.getHeight()
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', (pw - 100) / 2, (ph - 100) / 2, 100, 100)
          pdf.save(`${qrName}.pdf`)
          URL.revokeObjectURL(url)
        }
        img.src = url
      } else {
        await inst.download({ name: qrName, extension: type })
      }
    } catch (err) { console.error('Download error:', err) }
    setDownloading(false)
  }

  return (
    <div className="relative">
      <div className="w-full aspect-square flex items-center justify-center rounded-xl bg-white border border-gray-100 overflow-hidden p-2">
        <QRPreview
          data={content || 'https://qr-maker.dev'}
          style={style}
          size={size}
          instanceRef={instanceRef}
        />
      </div>
      {showDownload && (
        <div className="relative mt-2">
          <div className="flex gap-1">
            <button onClick={() => download('png')} disabled={downloading}
              className="flex-1 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-center gap-1 disabled:opacity-50">
              <Download size={11} /> {downloading ? '…' : 'PNG'}
            </button>
            <div className="relative">
              <button onClick={() => setMenu(!menu)}
                className="py-1.5 px-2 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                <ChevronDown size={11} />
              </button>
              {menu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 bottom-8 bg-white border border-gray-100 rounded-xl shadow-medium z-20 w-28 py-1">
                    {(['png', 'svg', 'pdf'] as const).map(f => (
                      <button key={f} onClick={() => download(f)}
                        className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 font-medium uppercase">
                        {f}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
