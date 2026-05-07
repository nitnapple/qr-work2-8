import { NextRequest, NextResponse } from 'next/server'
import { createServerClientInstance } from '@/lib/supabase-server'

// PATCH /api/qr — update a QR code
export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createServerClientInstance()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await req.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json({ error: 'QR code ID required' }, { status: 400 })
    }

    // Verify ownership
    const { data: existing } = await supabase
      .from('qr_codes')
      .select('id, user_id, content, is_dynamic')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'QR code not found or access denied' }, { status: 404 })
    }

    // Build safe update object
    const safeUpdates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }

    if (updates.name !== undefined) safeUpdates.name = updates.name
    if (updates.content !== undefined) safeUpdates.content = updates.content
    if (updates.custom_slug !== undefined) safeUpdates.custom_slug = updates.custom_slug || null
    if (updates.expires_at !== undefined) safeUpdates.expires_at = updates.expires_at || null
    if (updates.scan_limit !== undefined) safeUpdates.scan_limit = updates.scan_limit || null
    if (updates.notes !== undefined) safeUpdates.notes = updates.notes
    if (updates.tags !== undefined) safeUpdates.tags = updates.tags
    if (updates.status !== undefined) safeUpdates.status = updates.status
    if (updates.is_favorite !== undefined) safeUpdates.is_favorite = updates.is_favorite

    const { error: updateError } = await supabase
      .from('qr_codes')
      .update(safeUpdates)
      .eq('id', id)
      .eq('user_id', user.id)

    if (updateError) {
      console.error('[/api/qr PATCH]', updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Log redirect history if content changed on dynamic QR
    const contentChanged = updates.content && updates.content !== existing.content && existing.is_dynamic
    if (contentChanged) {
      await supabase.from('qr_redirect_history').insert({
        qr_code_id: id,
        old_content: existing.content,
        new_content: updates.content,
        changed_by: user.id,
      }).then(({ error }) => {
        if (error) console.warn('[/api/qr] history insert:', error.message)
      })
    }

    return NextResponse.json({ ok: true, contentChanged })
  } catch (err) {
    console.error('[/api/qr PATCH] unexpected:', err)
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 })
  }
}
