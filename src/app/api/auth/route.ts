import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID || '8262090447'

/** Map a Supabase snake_case row to the camelCase ProfileInfo shape */
function mapRow(row: Record<string, unknown>): Record<string, unknown> & { isAdmin: boolean; telegramId: string } {
  return {
    id: row.id as string,
    telegramId: row.telegram_id as string,
    username: (row.username ?? undefined) as string | undefined,
    firstName: (row.first_name ?? undefined) as string | undefined,
    age: (row.age ?? undefined) as number | undefined,
    countryCode: (row.country_code ?? undefined) as string | undefined,
    cityId: (row.city_id ?? undefined) as string | undefined,
    cityName: (row.city_name ?? undefined) as string | undefined,
    countryName: (row.country_name ?? undefined) as string | undefined,
    position: (row.position ?? undefined) as string | undefined,
    lookingFor: (row.looking_for ?? undefined) as string | undefined,
    vibes: (row.vibes ?? []) as string[],
    bio: (row.bio ?? undefined) as string | undefined,
    moodStatus: (row.mood_status ?? undefined) as string | undefined,
    profileTags: (row.profile_tags ?? []) as string[],
    isProfileComplete: (row.is_profile_complete ?? false) as boolean,
    isBanned: (row.is_banned ?? false) as boolean,
    subscriptionPlan: (row.subscription_plan ?? 'free') as string,
    subscriptionExpiry: (row.subscription_expiry ?? undefined) as string | undefined,
    profileViews: (row.profile_views ?? 0) as number,
    streak: (row.streak ?? 0) as number,
    lastActive: (row.last_active ?? new Date().toISOString()) as string,
    createdAt: (row.created_at ?? new Date().toISOString()) as string,
    isAdmin: (row.telegram_id as string) === ADMIN_ID,
  }
}

export async function POST(req: NextRequest) {
  try {
    const { telegramId, username, firstName } = await req.json()

    if (!telegramId) {
      return NextResponse.json(
        { error: 'telegramId is required' },
        { status: 400 },
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({
        id: 'local-' + telegramId,
        telegramId: telegramId,
        username: username || null,
        firstName: firstName || null,
        isProfileComplete: false,
        isBanned: false,
        subscriptionPlan: 'free',
        isAdmin: false,
      })
    }

    // 1. Check if a profile with this telegram_id already exists
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('telegram_id', String(telegramId))
      .maybeSingle()

    if (fetchError) {
      console.error('Supabase fetch error:', fetchError)
      return NextResponse.json(
        { error: 'Failed to look up profile' },
        { status: 500 },
      )
    }

    if (existing) {
      return NextResponse.json(mapRow(existing))
    }

    // 2. Profile doesn't exist — check app_settings for grant_all_gold
    let subscriptionPlan = 'free'
    let isGoldPromo = false

    const { data: setting } = await supabaseAdmin
      .from('app_settings')
      .select('value')
      .eq('key', 'grant_all_gold')
      .maybeSingle()

    if (setting?.value === true || setting?.value === 'true') {
      subscriptionPlan = 'gold'
      isGoldPromo = true
    }

    // 3. Create the new profile
    const { data: created, error: insertError } = await supabaseAdmin
      .from('profiles')
      .insert({
        telegram_id: String(telegramId),
        username: username || null,
        first_name: firstName || null,
        subscription_plan: subscriptionPlan,
        is_gold_promo: isGoldPromo,
      })
      .select('*')
      .single()

    if (insertError) {
      console.error('Supabase insert error:', insertError)
      return NextResponse.json(
        { error: 'Failed to create profile' },
        { status: 500 },
      )
    }

    return NextResponse.json(mapRow(created))
  } catch (error) {
    console.error('Auth error:', error)
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 },
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const telegramId = req.nextUrl.searchParams.get('telegramId')

    if (!telegramId) {
      return NextResponse.json(
        { error: 'telegramId query parameter is required' },
        { status: 400 },
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({
        id: 'local-' + telegramId,
        telegramId: telegramId,
        username: null,
        firstName: null,
        isProfileComplete: false,
        isBanned: false,
        subscriptionPlan: 'free',
        isAdmin: false,
      })
    }

    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('telegram_id', telegramId)
      .maybeSingle()

    if (error) {
      console.error('Supabase fetch error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch profile' },
        { status: 500 },
      )
    }

    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 },
      )
    }

    return NextResponse.json(mapRow(profile))
  } catch (error) {
    console.error('Profile fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 },
    )
  }
}
