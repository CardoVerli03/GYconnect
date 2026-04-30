import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID || '8262090447'

export async function GET(request: NextRequest) {
  try {
    const telegramId = request.nextUrl.searchParams.get('telegramId')

    if (!telegramId || telegramId !== ADMIN_ID) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({
        totalUsers: 0,
        activeToday: 0,
        premiumUsers: 0,
        reportsPending: 0,
        revenue: 0,
      })
    }

    const twentyFourHoursAgo = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    ).toISOString()

    // Total users
    const { count: total } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
    const totalUsers = total ?? 0

    // Active today (last_active within 24h)
    const { count: active } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('last_active', twentyFourHoursAgo)
    const activeToday = active ?? 0

    // Premium users (subscription_plan is not 'free')
    const { count: premium } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .neq('subscription_plan', 'free')
    const premiumUsers = premium ?? 0

    // Reports pending (total count for now)
    const { count: reports } = await supabaseAdmin
      .from('reports')
      .select('*', { count: 'exact', head: true })
    const reportsPending = reports ?? 0

    // Revenue (sum of verified payments)
    const { data: payments } = await supabaseAdmin
      .from('payments')
      .select('amount')
      .eq('is_verified', true)
    const revenue =
      payments?.reduce(
        (sum: number, p: { amount: number }) => sum + (p.amount || 0),
        0
      ) ?? 0

    return NextResponse.json({
      totalUsers,
      activeToday,
      premiumUsers,
      reportsPending,
      revenue: Number(revenue.toFixed(2)),
    })
  } catch (error) {
    console.error('Admin stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch admin stats' },
      { status: 500 }
    )
  }
}
