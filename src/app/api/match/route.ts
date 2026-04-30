import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { fromUserId, toUserId, action } = await req.json()

    if (!fromUserId || !toUserId || !action) {
      return NextResponse.json(
        { error: 'fromUserId, toUserId, and action are required' },
        { status: 400 }
      )
    }

    if (!['like', 'pass', 'super_like'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Use like, pass, or super_like' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({ isMatched: false })
    }

    const isSuperLike = action === 'super_like'

    // 1. Insert a row into matches table
    const { data: newMatch, error: insertError } = await supabaseAdmin
      .from('matches')
      .insert({
        from_user_id: fromUserId,
        to_user_id: toUserId,
        is_super_like: isSuperLike,
        is_matched: false,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Failed to create match:', insertError)
      return NextResponse.json(
        { error: 'Failed to process match action' },
        { status: 500 }
      )
    }

    // 2. Check if the other user already liked us
    const { data: reverseMatch, error: reverseError } = await supabaseAdmin
      .from('matches')
      .select('id')
      .eq('from_user_id', toUserId)
      .eq('to_user_id', fromUserId)
      .maybeSingle()

    if (reverseError) {
      console.error('Failed to check reverse match:', reverseError)
      return NextResponse.json(
        { error: 'Failed to process match action' },
        { status: 500 }
      )
    }

    let isMatched = false
    let chatId: string | undefined

    // 3. If mutual like exists, update BOTH rows to is_matched = true
    if (reverseMatch) {
      isMatched = true

      // Update the new match row
      const { error: updateNewError } = await supabaseAdmin
        .from('matches')
        .update({ is_matched: true })
        .eq('id', newMatch.id)

      if (updateNewError) {
        console.error('Failed to update new match:', updateNewError)
      }

      // Update the reverse match row
      const { error: updateReverseError } = await supabaseAdmin
        .from('matches')
        .update({ is_matched: true })
        .eq('id', reverseMatch.id)

      if (updateReverseError) {
        console.error('Failed to update reverse match:', updateReverseError)
      }

      // 4. If matched, create a chat
      // Check if a chat already exists between these two users
      const { data: existingChats, error: chatCheckError } = await supabaseAdmin
        .from('chat_members')
        .select('chat_id')
        .in('user_id', [fromUserId, toUserId])

      if (chatCheckError) {
        console.error('Failed to check existing chats:', chatCheckError)
      }

      // Find chat_ids that have both users as members
      let chatAlreadyExists = false
      if (existingChats && existingChats.length >= 2) {
        const chatIdCounts: Record<string, number> = {}
        for (const cm of existingChats) {
          chatIdCounts[cm.chat_id] = (chatIdCounts[cm.chat_id] || 0) + 1
        }
        const sharedChatId = Object.entries(chatIdCounts).find(
          ([_, count]) => count === 2
        )?.[0]
        if (sharedChatId) {
          chatAlreadyExists = true
          chatId = sharedChatId
        }
      }

      if (!chatAlreadyExists) {
        // Insert into chats table
        const { data: chat, error: chatError } = await supabaseAdmin
          .from('chats')
          .insert({})
          .select()
          .single()

        if (chatError) {
          console.error('Failed to create chat:', chatError)
        } else if (chat) {
          chatId = chat.id

          // Insert 2 rows into chat_members table
          const { error: membersError } = await supabaseAdmin
            .from('chat_members')
            .insert([
              { chat_id: chat.id, user_id: fromUserId },
              { chat_id: chat.id, user_id: toUserId },
            ])

          if (membersError) {
            console.error('Failed to create chat members:', membersError)
          }
        }
      }
    }

    return NextResponse.json({
      isMatched,
      chatId,
    })
  } catch (error) {
    console.error('Match error:', error)
    return NextResponse.json(
      { error: 'Failed to process match action' },
      { status: 500 }
    )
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

    // Query matches where user is involved and is_matched = true
    const { data: matches, error: matchesError } = await supabaseAdmin
      .from('matches')
      .select('id, from_user_id, to_user_id, is_super_like, created_at, is_matched')
      .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`)
      .eq('is_matched', true)

    if (matchesError) {
      console.error('Failed to fetch matches:', matchesError)
      return NextResponse.json(
        { error: 'Failed to fetch matches' },
        { status: 500 }
      )
    }

    if (!matches || matches.length === 0) {
      return NextResponse.json([])
    }

    // Collect the matched user IDs
    const matchedUserIds = matches.map((m) =>
      m.from_user_id === userId ? m.to_user_id : m.from_user_id
    )

    // Fetch matched profiles
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .in('id', matchedUserIds)

    if (profilesError) {
      console.error('Failed to fetch matched profiles:', profilesError)
      return NextResponse.json(
        { error: 'Failed to fetch matches' },
        { status: 500 }
      )
    }

    // Fetch chat memberships for the current user
    const { data: chatMembers, error: chatMembersError } = await supabaseAdmin
      .from('chat_members')
      .select('chat_id, user_id')
      .eq('user_id', userId)

    if (chatMembersError) {
      console.error('Failed to fetch chat members:', chatMembersError)
    }

    // Build a map of otherUserId -> chatId
    const chatMap: Record<string, string> = {}
    if (chatMembers && chatMembers.length > 0) {
      const chatIds = chatMembers.map((cm) => cm.chat_id)

      // Get all members for those chats
      const { data: allChatMembers } = await supabaseAdmin
        .from('chat_members')
        .select('chat_id, user_id')
        .in('chat_id', chatIds)

      if (allChatMembers) {
        for (const cm of allChatMembers) {
          if (cm.user_id !== userId) {
            chatMap[cm.user_id] = cm.chat_id
          }
        }
      }
    }

    // Build profile map for quick lookup
    const profileMap: Record<string, Record<string, unknown>> = {}
    for (const p of profiles ?? []) {
      profileMap[p.id] = p
    }

    // Map snake_case profile to camelCase
    function mapProfile(row: Record<string, unknown>) {
      return {
        id: row.id,
        telegramId: row.telegram_id,
        firstName: row.first_name,
        lastName: row.last_name,
        username: row.username,
        bio: row.bio,
        photoUrl: row.photo_url,
        age: row.age,
        gender: row.gender,
        position: row.position,
        countryCode: row.country_code,
        cityId: row.city_id,
        isProfileComplete: row.is_profile_complete,
        isBanned: row.is_banned,
        lastActive: row.last_active,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }
    }

    // Combine match data with profile and chat info
    const result = matches.map((m) => {
      const otherUserId =
        m.from_user_id === userId ? m.to_user_id : m.from_user_id
      const profile = profileMap[otherUserId]

      return {
        matchId: m.id,
        isSuperLike: m.is_super_like,
        createdAt: m.created_at,
        chatId: chatMap[otherUserId] ?? null,
        profile: profile ? mapProfile(profile) : null,
      }
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to fetch matches:', error)
    return NextResponse.json(
      { error: 'Failed to fetch matches' },
      { status: 500 }
    )
  }
}
