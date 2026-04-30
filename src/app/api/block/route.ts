import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

// POST: Block a user
export async function POST(req: NextRequest) {
  try {
    const { blockerId, blockedId } = await req.json()

    if (!blockerId || !blockedId) {
      return NextResponse.json(
        { error: 'blockerId and blockedId are required' },
        { status: 400 }
      )
    }

    if (blockerId === blockedId) {
      return NextResponse.json(
        { error: 'Cannot block yourself' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({ success: true })
    }

    // Check if already blocked
    const { data: existing } = await supabaseAdmin
      .from('blocks')
      .select('id')
      .eq('blocker_id', blockerId)
      .eq('blocked_id', blockedId)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ success: true, message: 'Already blocked' })
    }

    const { data, error } = await supabaseAdmin
      .from('blocks')
      .insert({
        blocker_id: blockerId,
        blocked_id: blockedId,
      })
      .select()
      .single()

    if (error) {
      console.error('Block creation error:', error)
      return NextResponse.json(
        { error: 'Failed to block user' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, block: data })
  } catch (error) {
    console.error('Block error:', error)
    return NextResponse.json(
      { error: 'Failed to block user' },
      { status: 500 }
    )
  }
}

// DELETE: Unblock a user
export async function DELETE(req: NextRequest) {
  try {
    const { blockerId, blockedId } = await req.json()

    if (!blockerId || !blockedId) {
      return NextResponse.json(
        { error: 'blockerId and blockedId are required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({ success: true })
    }

    const { error } = await supabaseAdmin
      .from('blocks')
      .delete()
      .eq('blocker_id', blockerId)
      .eq('blocked_id', blockedId)

    if (error) {
      console.error('Block deletion error:', error)
      return NextResponse.json(
        { error: 'Failed to unblock user' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unblock error:', error)
    return NextResponse.json(
      { error: 'Failed to unblock user' },
      { status: 500 }
    )
  }
}
