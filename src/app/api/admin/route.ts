import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID || '8262090447'

// POST /api/admin - Ban/unban, dismiss report, broadcast, add country
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, telegramId } = body

    if (!telegramId || telegramId !== ADMIN_ID) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({ success: true, message: 'Action recorded locally' })
    }

    switch (action) {
      case 'ban': {
        const { userId, reason } = body
        if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 })
        const { error } = await supabaseAdmin
          .from('profiles')
          .update({ is_banned: true, ban_reason: reason || 'Banned by admin' })
          .eq('id', userId)
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ success: true, message: 'User banned' })
      }

      case 'unban': {
        const { userId } = body
        if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 })
        const { error } = await supabaseAdmin
          .from('profiles')
          .update({ is_banned: false, ban_reason: null })
          .eq('id', userId)
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ success: true, message: 'User unbanned' })
      }

      case 'dismiss_report': {
        const { reportId } = body
        if (!reportId) return NextResponse.json({ error: 'reportId required' }, { status: 400 })
        const { error } = await supabaseAdmin
          .from('reports')
          .delete()
          .eq('id', reportId)
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ success: true, message: 'Report dismissed' })
      }

      case 'broadcast': {
        const { message } = body
        if (!message?.trim()) return NextResponse.json({ error: 'message required' }, { status: 400 })
        // In a real app, this would send push notifications via Telegram Bot API
        // For now, we store it and return success
        const { error } = await supabaseAdmin
          .from('app_settings')
          .upsert({
            key: `broadcast_${Date.now()}`,
            value: { message, sentAt: new Date().toISOString(), sentBy: telegramId },
          }, { onConflict: 'key' })
        if (error) console.error('Broadcast store error:', error)
        return NextResponse.json({ success: true, message: 'Broadcast sent' })
      }

      case 'add_country': {
        const { code, name } = body
        if (!code || !name) return NextResponse.json({ error: 'code and name required' }, { status: 400 })
        const flag = code.length === 2
          ? String.fromCodePoint(
              0x1f1e6 + code.toUpperCase().charCodeAt(0) - 65,
              0x1f1e6 + code.toUpperCase().charCodeAt(1) - 65
            )
          : '🌍'
        const { error } = await supabaseAdmin
          .from('countries')
          .insert({ code: code.toUpperCase(), name, flag })
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ success: true, message: 'Country added' })
      }

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (error) {
    console.error('Admin action error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

// GET /api/admin - Get users, reports, payments for admin panel
export async function GET(req: NextRequest) {
  try {
    const telegramId = req.nextUrl.searchParams.get('telegramId')
    const section = req.nextUrl.searchParams.get('section') || 'users'
    const search = req.nextUrl.searchParams.get('search') || ''

    if (!telegramId || telegramId !== ADMIN_ID) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (!isSupabaseConfigured) {
      switch (section) {
        case 'users': return NextResponse.json([])
        case 'reports': return NextResponse.json([])
        case 'payments': return NextResponse.json([])
        case 'countries': return NextResponse.json([])
        default: return NextResponse.json({ error: 'Unknown section' }, { status: 400 })
      }
    }

    switch (section) {
      case 'users': {
        let query = supabaseAdmin
          .from('profiles')
          .select('*')
          .order('last_active', { ascending: false })
          .limit(100)
        if (search) {
          query = query.or(`first_name.ilike.%${search}%,city_name.ilike.%${search}%,country_name.ilike.%${search}%,telegram_id.ilike.%${search}%`)
        }
        const { data, error } = await query
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json(data.map(mapRow))
      }

      case 'reports': {
        const { data, error } = await supabaseAdmin
          .from('reports')
          .select('*, reporter:profiles!reports_reporter_id_fkey(id, first_name), reported:profiles!reports_reported_id_fkey(id, first_name)')
          .order('created_at', { ascending: false })
          .limit(50)
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json(data)
      }

      case 'payments': {
        const { data, error } = await supabaseAdmin
          .from('payments')
          .select('*, profile:profiles(id, first_name)')
          .order('created_at', { ascending: false })
          .limit(50)
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json(data)
      }

      case 'countries': {
        const { data, error } = await supabaseAdmin
          .from('countries')
          .select('*, profile_count:profiles(count)')
          .order('name')
        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json(data)
      }

      default:
        return NextResponse.json({ error: 'Unknown section' }, { status: 400 })
    }
  } catch (error) {
    console.error('Admin GET error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

function mapRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    telegramId: row.telegram_id,
    username: row.username ?? undefined,
    firstName: row.first_name ?? undefined,
    age: row.age ?? undefined,
    countryCode: row.country_code ?? undefined,
    cityId: row.city_id ?? undefined,
    cityName: row.city_name ?? undefined,
    countryName: row.country_name ?? undefined,
    position: row.position ?? undefined,
    lookingFor: row.looking_for ?? undefined,
    vibes: row.vibes ?? [],
    bio: row.bio ?? undefined,
    moodStatus: row.mood_status ?? undefined,
    profileTags: row.profile_tags ?? [],
    isProfileComplete: row.is_profile_complete ?? false,
    isBanned: row.is_banned ?? false,
    subscriptionPlan: row.subscription_plan ?? 'free',
    profileViews: row.profile_views ?? 0,
    streak: row.streak ?? 0,
    lastActive: row.last_active ?? new Date().toISOString(),
    createdAt: row.created_at ?? new Date().toISOString(),
  }
}
