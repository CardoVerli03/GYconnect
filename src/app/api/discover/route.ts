import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

function mapProfileToCamelCase(row: Record<string, unknown>) {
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

export async function GET(request: NextRequest) {
  try {
    const countryCode = request.nextUrl.searchParams.get('countryCode')
    const userId = request.nextUrl.searchParams.get('userId')
    const position = request.nextUrl.searchParams.get('position')
    const limitParam = request.nextUrl.searchParams.get('limit')
    const limit = limitParam ? parseInt(limitParam, 10) : 20

    if (!countryCode) {
      return NextResponse.json(
        { error: 'countryCode is required' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json([])
    }

    // Get IDs of profiles already liked/passed by current user
    const { data: existingMatches, error: matchError } = await supabaseAdmin
      .from('matches')
      .select('to_user_id')
      .eq('from_user_id', userId)

    if (matchError) {
      console.error('Failed to fetch existing matches:', matchError)
      return NextResponse.json(
        { error: 'Failed to fetch discover profiles' },
        { status: 500 }
      )
    }

    const likedUserIds = (existingMatches ?? []).map((m) => m.to_user_id)

    // Build the query for discoverable profiles
    let query = supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('country_code', countryCode)
      .eq('is_banned', false)
      .eq('is_profile_complete', true)
      .neq('id', userId)
      .order('last_active', { ascending: false })
      .limit(limit)

    // Exclude already liked/passed profiles
    if (likedUserIds.length > 0) {
      query = query.not('id', 'in', `(${likedUserIds.join(',')})`)
    }

    // Filter by position if provided
    if (position) {
      query = query.eq('position', position)
    }

    const { data: profiles, error: profilesError } = await query

    if (profilesError) {
      console.error('Failed to fetch discover profiles:', profilesError)
      return NextResponse.json(
        { error: 'Failed to fetch profiles' },
        { status: 500 }
      )
    }

    // Map snake_case to camelCase
    const mapped = (profiles ?? []).map(mapProfileToCamelCase)

    return NextResponse.json(mapped)
  } catch (error) {
    console.error('Failed to fetch discover profiles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profiles' },
      { status: 500 }
    )
  }
}
