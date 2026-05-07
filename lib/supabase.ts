/**
 * lib/supabase.ts — Browser client only (safe for Client Components)
 * Initialised lazily inside the function to avoid build-time crashes
 */
import { createBrowserClient as _createBrowserClient } from '@supabase/ssr'

export function createBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  return _createBrowserClient(url, key)
}
