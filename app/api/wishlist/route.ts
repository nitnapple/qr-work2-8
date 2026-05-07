import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 })
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey)
    const { email } = await req.json()

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
    }

    const normalised = email.trim().toLowerCase()

    const { error } = await supabase
      .from('wishlist')
      .insert({ email: normalised })

    // Duplicate email — treat as success
    if (error && error.code === '23505') {
      return NextResponse.json({ ok: true })
    }

    if (error) {
      console.error('[wishlist] error:', error)
      return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[wishlist] unexpected:', err)
    return NextResponse.json({ error: 'Unexpected error.' }, { status: 500 })
  }
}
