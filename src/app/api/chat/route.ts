import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

function mapProfileToCamelCase(row: Record<string, unknown>) {
  return {
    id: row.id,
    username: row.username,
    firstName: row.first_name,
    age: row.age,
    countryCode: row.country_code,
    cityId: row.city_id,
    cityName: row.city_name,
    countryName: row.country_name,
    position: row.position,
    lookingFor: row.looking_for,
    vibes: row.vibes,
    bio: row.bio,
    moodStatus: row.mood_status,
    profileTags: row.profile_tags,
    avatarUrl: row.avatar_url,
    isProfileComplete: row.is_profile_complete,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapMessageToCamelCase(row: Record<string, unknown>) {
  return {
    id: row.id,
    chatId: row.chat_id,
    senderId: row.sender_id,
    content: row.content,
    messageType: row.message_type,
    photoUrl: row.photo_url,
    photoExpiresAt: row.photo_expires_at,
    isRead: row.is_read,
    createdAt: row.created_at,
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json([])
    }

    // 1. Find all chat_members rows for this user
    const { data: chatMembers, error: cmError } = await supabaseAdmin
      .from('chat_members')
      .select('chat_id')
      .eq('user_id', userId)

    if (cmError) throw cmError

    if (!chatMembers || chatMembers.length === 0) {
      return NextResponse.json([])
    }

    const chatIds = chatMembers.map((cm) => cm.chat_id)

    // 2. For each chat, find the OTHER member
    const { data: allMembers, error: membersError } = await supabaseAdmin
      .from('chat_members')
      .select('chat_id, user_id')
      .in('chat_id', chatIds)

    if (membersError) throw membersError

    // Build a map: chatId -> other user id
    const otherUserMap = new Map<string, string>()
    for (const m of allMembers) {
      if (m.user_id !== userId) {
        otherUserMap.set(m.chat_id, m.user_id)
      }
    }

    const otherUserIds = [...new Set(otherUserMap.values())]

    // 3. Fetch other users' profiles
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .in('id', otherUserIds)

    if (profilesError) throw profilesError

    const profileMap = new Map<string, ReturnType<typeof mapProfileToCamelCase>>()
    for (const p of profiles) {
      profileMap.set(p.id, mapProfileToCamelCase(p))
    }

    // 4. Fetch the last message in each chat
    const { data: chats, error: chatsError } = await supabaseAdmin
      .from('chats')
      .select('id, created_at, updated_at')
      .in('id', chatIds)

    if (chatsError) throw chatsError

    // Fetch last messages — get the most recent message per chat
    const { data: lastMessages, error: lmError } = await supabaseAdmin
      .from('messages')
      .select('*')
      .in('chat_id', chatIds)
      .order('created_at', { ascending: false })

    if (lmError) throw lmError

    // Build a map: chatId -> last message (most recent)
    const lastMessageMap = new Map<string, Record<string, unknown>>()
    for (const msg of lastMessages ?? []) {
      if (!lastMessageMap.has(msg.chat_id)) {
        lastMessageMap.set(msg.chat_id, msg)
      }
    }

    // 5. Count unread messages per chat (is_read = false AND sender_id != userId)
    const { data: unreadData, error: unreadError } = await supabaseAdmin
      .from('messages')
      .select('chat_id')
      .in('chat_id', chatIds)
      .eq('is_read', false)
      .neq('sender_id', userId)

    if (unreadError) throw unreadError

    const unreadMap = new Map<string, number>()
    for (const row of unreadData ?? []) {
      unreadMap.set(row.chat_id, (unreadMap.get(row.chat_id) || 0) + 1)
    }

    // 6. Build response array
    const chatList = chats.map((chat) => {
      const otherUserId = otherUserMap.get(chat.id)
      const otherUser = otherUserId ? profileMap.get(otherUserId) ?? null : null
      const lastMsgRow = lastMessageMap.get(chat.id)
      const lastMessage = lastMsgRow ? mapMessageToCamelCase(lastMsgRow) : null

      return {
        id: chat.id,
        otherUser,
        lastMessage,
        lastMessageTime: lastMsgRow?.created_at ?? chat.updated_at,
        unread: unreadMap.get(chat.id) || 0,
      }
    })

    // 7. Sort by most recent message first
    chatList.sort((a, b) => {
      const timeA = a.lastMessageTime ? new Date(a.lastMessageTime as string).getTime() : 0
      const timeB = b.lastMessageTime ? new Date(b.lastMessageTime as string).getTime() : 0
      return timeB - timeA
    })

    return NextResponse.json(chatList)
  } catch (error) {
    console.error('Failed to fetch chats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chats' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const { chatId, senderId, content, messageType, photoUrl } = await req.json()

    if (!chatId || !senderId || !content) {
      return NextResponse.json(
        { error: 'chatId, senderId, and content are required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({
        id: 'local-msg-' + Date.now(),
        chatId: chatId,
        senderId: senderId,
        content: content,
        messageType: messageType || 'text',
        isRead: false,
        createdAt: new Date().toISOString(),
      })
    }

    // 1. Insert into messages table
    const insertData: Record<string, unknown> = {
      chat_id: chatId,
      sender_id: senderId,
      content,
      message_type: messageType || 'text',
      photo_url: photoUrl || null,
    }

    // 2. For photo messages, set photo_expires_at = now() + 30 minutes
    if (messageType === 'photo') {
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()
      insertData.photo_expires_at = expiresAt
    }

    const { data: message, error: msgError } = await supabaseAdmin
      .from('messages')
      .insert(insertData)
      .select()
      .single()

    if (msgError) throw msgError

    // 3. Update the chat's updated_at to now()
    const { error: chatUpdateError } = await supabaseAdmin
      .from('chats')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', chatId)

    if (chatUpdateError) throw chatUpdateError

    // 4. Return the created message mapped to camelCase
    return NextResponse.json(mapMessageToCamelCase(message))
  } catch (error) {
    console.error('Failed to send message:', error)
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    )
  }
}
