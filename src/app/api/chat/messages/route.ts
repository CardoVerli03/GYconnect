import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

// GET /api/chat/messages?chatId=xxx&userId=xxx - Get messages for a chat
export async function GET(req: NextRequest) {
  try {
    const chatId = req.nextUrl.searchParams.get('chatId')
    const userId = req.nextUrl.searchParams.get('userId')
    const limit = parseInt(req.nextUrl.searchParams.get('limit') || '50')
    const before = req.nextUrl.searchParams.get('before') // for pagination

    if (!chatId || !userId) {
      return NextResponse.json({ error: 'chatId and userId required' }, { status: 400 })
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json([])
    }

    // Verify user is a member of this chat
    const { data: membership } = await supabaseAdmin
      .from('chat_members')
      .select('id')
      .eq('chat_id', chatId)
      .eq('user_id', userId)
      .maybeSingle()

    if (!membership) {
      return NextResponse.json({ error: 'Not a member of this chat' }, { status: 403 })
    }

    // Fetch messages
    let query = supabaseAdmin
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .is('expires_at', null) // not expired - or we can filter differently
      .order('created_at', { ascending: false })
      .limit(limit)

    if (before) {
      query = query.lt('created_at', before)
    }

    const { data: messages, error } = await query

    if (error) {
      console.error('Messages fetch error:', error)
      return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
    }

    // Mark messages as read (messages sent by the other person)
    const unreadIds = messages
      ?.filter(m => !m.is_read && m.sender_id !== userId)
      .map(m => m.id) || []

    if (unreadIds.length > 0) {
      await supabaseAdmin
        .from('messages')
        .update({ is_read: true })
        .in('id', unreadIds)
    }

    // Map and return (reverse order so oldest first)
    const mapped = (messages || []).reverse().map(m => ({
      id: m.id,
      chatId: m.chat_id,
      senderId: m.sender_id,
      content: m.content,
      messageType: m.message_type || 'text',
      photoUrl: m.photo_url ?? undefined,
      photoExpiresAt: m.photo_expires_at ?? undefined,
      photoViewed: m.photo_viewed ?? false,
      isRead: m.is_read,
      createdAt: m.created_at,
    }))

    return NextResponse.json(mapped)
  } catch (error) {
    console.error('Messages fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}
