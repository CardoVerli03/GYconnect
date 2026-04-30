import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID || '8262090447'
const SETTING_KEY = 'grant_all_gold'

export async function GET(request: NextRequest) {
  try {
    const telegramId = request.nextUrl.searchParams.get('telegramId')

    if (!telegramId || telegramId !== ADMIN_ID) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({ enabled: false, promoCount: 0 })
    }

    // Get current setting from app_settings
    let enabled = false
    const { data: setting } = await supabaseAdmin
      .from('app_settings')
      .select('value')
      .eq('key', SETTING_KEY)
      .single()

    if (setting) {
      enabled = setting.value === true || setting.value === 'true'
    }

    // Count profiles where is_gold_promo = true
    const { count: promoCount } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('is_gold_promo', true)

    return NextResponse.json({
      enabled,
      promoCount: promoCount ?? 0,
    })
  } catch (error) {
    console.error('Grant gold GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch grant gold status' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const { enabled, telegramId } = await req.json()

    if (!telegramId || telegramId !== ADMIN_ID) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (typeof enabled !== 'boolean') {
      return NextResponse.json(
        { error: 'enabled (boolean) is required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({
        success: true,
        enabled,
        promoCount: 0,
        message: enabled
          ? 'Gold access granted to all free users (local)'
          : 'All promo users reverted to free plan (local)',
      })
    }

    // Upsert the app_settings entry
    const { error: upsertError } = await supabaseAdmin
      .from('app_settings')
      .upsert(
        { key: SETTING_KEY, value: enabled },
        { onConflict: 'key' }
      )

    if (upsertError) {
      console.error('Failed to upsert app_settings:', upsertError)
      return NextResponse.json(
        { error: 'Failed to update setting' },
        { status: 500 }
      )
    }

    if (enabled) {
      // Grant Gold to all free users who aren't already on promo
      const { error: grantError } = await supabaseAdmin
        .from('profiles')
        .update({
          subscription_plan: 'gold',
          is_gold_promo: true,
        })
        .eq('subscription_plan', 'free')
        .neq('is_gold_promo', true)

      if (grantError) {
        console.error('Supabase grant gold update failed:', grantError)
      }
    } else {
      // Revert all promo users back to free
      const { error: revertError } = await supabaseAdmin
        .from('profiles')
        .update({
          subscription_plan: 'free',
          is_gold_promo: false,
        })
        .eq('is_gold_promo', true)

      if (revertError) {
        console.error('Supabase revert gold update failed:', revertError)
      }
    }

    // Count promo users after update
    const { count: promoCount } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('is_gold_promo', true)

    return NextResponse.json({
      success: true,
      enabled,
      promoCount: promoCount ?? 0,
      message: enabled
        ? 'Gold access granted to all free users'
        : 'All promo users reverted to free plan',
    })
  } catch (error) {
    console.error('Grant gold POST error:', error)
    return NextResponse.json(
      { error: 'Failed to update grant gold setting' },
      { status: 500 }
    )
  }
}
