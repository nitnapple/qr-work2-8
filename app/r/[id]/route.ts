import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { parseUserAgent } from '@/lib/device-detect'

export const dynamic = 'force-dynamic'
export const runtime = 'edge'

const PAUSED_HTML = (msg?: string) => `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>QR Code Paused</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:system-ui,sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f9fafb;padding:20px}.card{background:white;border-radius:20px;padding:48px 40px;text-align:center;max-width:380px;box-shadow:0 4px 32px rgba(0,0,0,.08)}.icon{font-size:52px;margin-bottom:20px}h1{font-size:22px;font-weight:700;color:#111827;margin-bottom:10px}p{color:#6b7280;font-size:15px;line-height:1.6}.badge{display:inline-block;margin-top:20px;padding:6px 14px;background:#f3f4f6;border-radius:99px;font-size:12px;color:#9ca3af}</style>
</head><body><div class="card"><div class="icon">⏸️</div><h1>QR code paused</h1><p>${msg||'The owner has temporarily disabled this QR code.'}</p><span class="badge">Powered by QR Maker</span></div></body></html>`

const EXPIRED_HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Expired</title><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:system-ui,sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f9fafb;padding:20px}.card{background:white;border-radius:20px;padding:48px 40px;text-align:center;max-width:380px;box-shadow:0 4px 32px rgba(0,0,0,.08)}</style></head><body><div class="card"><div style="font-size:52px;margin-bottom:20px">⏰</div><h1 style="font-size:22px;font-weight:700;color:#111827;margin-bottom:10px">QR code expired</h1><p style="color:#6b7280;font-size:15px">This QR code is no longer active.</p></div></body></html>`

const LIMIT_HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Limit Reached</title><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:system-ui,sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f9fafb;padding:20px}.card{background:white;border-radius:20px;padding:48px 40px;text-align:center;max-width:380px;box-shadow:0 4px 32px rgba(0,0,0,.08)}</style></head><body><div class="card"><div style="font-size:52px;margin-bottom:20px">🚫</div><h1 style="font-size:22px;font-weight:700;color:#111827;margin-bottom:10px">Scan limit reached</h1><p style="color:#6b7280;font-size:15px">This QR code has reached its maximum scan count.</p></div></body></html>`

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { searchParams } = new URL(request.url)

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) return NextResponse.redirect(new URL('/', request.url))

  const supabase = createClient(supabaseUrl, serviceKey)

  // 1. Look up by id first, then custom_slug
  let { data: qr } = await supabase
    .from('qr_codes')
    .select('id,content,is_dynamic,status,scans,expires_at,scan_limit,notes')
    .eq('id', id).single()

  if (!qr) {
    const { data: bySlug } = await supabase
      .from('qr_codes')
      .select('id,content,is_dynamic,status,scans,expires_at,scan_limit,notes')
      .eq('custom_slug', id).single()
    qr = bySlug
  }

  if (!qr) return NextResponse.redirect(new URL('/', request.url))

  // 2. Status checks
  if (qr.status === 'paused' || qr.status === 'archived')
    return new NextResponse(PAUSED_HTML(qr.notes), { status: 200, headers: { 'Content-Type': 'text/html' } })

  if (qr.expires_at && new Date(qr.expires_at) < new Date())
    return new NextResponse(EXPIRED_HTML, { status: 200, headers: { 'Content-Type': 'text/html' } })

  if (qr.scan_limit && qr.scans >= qr.scan_limit)
    return new NextResponse(LIMIT_HTML, { status: 200, headers: { 'Content-Type': 'text/html' } })

  // 3. Build redirect response FIRST — fastest path
  let destination = qr.content || '/'
  if (destination && !destination.startsWith('http://') && !destination.startsWith('https://'))
    destination = 'https://' + destination

  let validUrl = true
  try { new URL(destination) } catch { validUrl = false }
  if (!validUrl) return NextResponse.redirect(new URL('/', request.url))

  const redirectResponse = NextResponse.redirect(destination, { status: 302 })

  // 4. Log scan async (non-blocking) — only for dynamic QRs
  if (qr.is_dynamic) {
    ;(async () => {
      try {
        const ua = request.headers.get('user-agent') || ''
        const { device, browser, os } = parseUserAgent(ua)

        // ── Location: try Vercel geo headers first (works in production) ──
        let country = request.headers.get('x-vercel-ip-country') || ''
        let city    = request.headers.get('x-vercel-ip-city') || ''
        let state   = request.headers.get('x-vercel-ip-region') || ''

        // ── Fallback: use ip-api.com for localhost/dev ──────────────────
        if (!country) {
          const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
          if (ip && ip !== '127.0.0.1' && ip !== '::1' && !ip.startsWith('192.168')) {
            try {
              const geo = await fetch(`http://ip-api.com/json/${ip}?fields=country,countryCode,city,regionName`, {
                signal: AbortSignal.timeout(1500),
              })
              if (geo.ok) {
                const geoData = await geo.json()
                country = geoData.countryCode || geoData.country || ''
                city    = geoData.city || ''
                state   = geoData.regionName || ''
              }
            } catch { /* geo lookup failed — continue without location */ }
          }
        }

        const ip      = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || ''
        const referrer = request.headers.get('referer') || ''
        const utmSource   = searchParams.get('utm_source') || ''
        const utmMedium   = searchParams.get('utm_medium') || ''
        const utmCampaign = searchParams.get('utm_campaign') || ''

        await Promise.all([
          supabase.from('qr_scans').insert({
            qr_code_id: qr.id,
            device, browser, os,
            country, city, state,
            ip_address: ip,
            referrer,
            utm_source: utmSource,
            utm_medium: utmMedium,
            utm_campaign: utmCampaign,
            scanned_at: new Date().toISOString(),
          }),
          supabase.from('qr_codes').update({
            scans: (qr.scans || 0) + 1,
            last_scanned_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }).eq('id', qr.id),
        ])
      } catch (err) {
        console.error('[scan-tracker]', err)
      }
    })()
  }

  return redirectResponse
}
