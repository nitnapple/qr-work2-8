/**
 * lib/device-detect.ts
 * Parse User-Agent string into device, browser, OS
 */

export interface DeviceInfo {
  device: string    // iPhone, Android, Desktop, Tablet
  browser: string   // Safari, Chrome, Firefox, etc.
  os: string        // iOS, Android, macOS, Windows, Linux
}

export function parseUserAgent(ua: string): DeviceInfo {
  const s = ua.toLowerCase()

  // ── Device ───────────────────────────────────────────────────────────────
  let device = 'Desktop'
  if (/ipad/.test(s)) {
    device = 'iPad'
  } else if (/iphone/.test(s)) {
    device = 'iPhone'
  } else if (/android/.test(s) && /mobile/.test(s)) {
    device = 'Android Phone'
  } else if (/android/.test(s)) {
    device = 'Android Tablet'
  } else if (/mobile/.test(s)) {
    device = 'Mobile'
  }

  // ── Browser ──────────────────────────────────────────────────────────────
  let browser = 'Other'
  if (/edg\//.test(s)) {
    browser = 'Edge'
  } else if (/opr\/|opera/.test(s)) {
    browser = 'Opera'
  } else if (/samsungbrowser/.test(s)) {
    browser = 'Samsung Browser'
  } else if (/chrome\//.test(s) && !/chromium/.test(s)) {
    browser = 'Chrome'
  } else if (/firefox\//.test(s)) {
    browser = 'Firefox'
  } else if (/safari\//.test(s) && !/chrome/.test(s)) {
    browser = 'Safari'
  } else if (/msie|trident/.test(s)) {
    browser = 'Internet Explorer'
  }

  // ── OS ───────────────────────────────────────────────────────────────────
  let os = 'Other'
  if (/iphone|ipad|ipod/.test(s)) {
    os = 'iOS'
  } else if (/android/.test(s)) {
    os = 'Android'
  } else if (/mac os x/.test(s)) {
    os = 'macOS'
  } else if (/windows/.test(s)) {
    os = 'Windows'
  } else if (/linux/.test(s)) {
    os = 'Linux'
  }

  return { device, browser, os }
}
