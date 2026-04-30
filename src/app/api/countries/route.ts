import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    if (!isSupabaseConfigured) {
      return NextResponse.json([
        { code: 'TZ', name: 'Tanzania', flag: '🇹🇿' },
        { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
        { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
        { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
        { code: 'IN', name: 'India', flag: '🇮🇳' },
        { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
      ])
    }

    const { data, error } = await supabaseAdmin
      .from('countries')
      .select('*')
      .order('name')

    if (error) {
      console.error('Failed to fetch countries:', error)
      // Return hardcoded fallback
      return NextResponse.json([
        { code: 'TZ', name: 'Tanzania', flag: '🇹🇿' },
        { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
        { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
        { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
        { code: 'IN', name: 'India', flag: '🇮🇳' },
        { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
      ])
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to fetch countries:', error)
    return NextResponse.json(
      { error: 'Failed to fetch countries' },
      { status: 500 }
    )
  }
}
