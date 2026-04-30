import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const countryCode = request.nextUrl.searchParams.get('countryCode')

    if (!isSupabaseConfigured) {
      return NextResponse.json([])
    }

    let query = supabaseAdmin
      .from('groups')
      .select('*')
      .order('is_default', { ascending: false })

    if (countryCode) {
      query = query.eq('country_code', countryCode)
    }

    const { data: groups, error } = await query

    if (error) {
      console.error('Failed to fetch groups:', error)
      return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 })
    }

    // Get member counts for each group
    const groupIds = (groups ?? []).map(g => g.id)
    const { data: memberCounts } = await supabaseAdmin
      .from('group_members')
      .select('group_id')
      .in('group_id', groupIds)

    // Count members per group
    const countMap: Record<string, number> = {}
    for (const m of memberCounts ?? []) {
      countMap[m.group_id] = (countMap[m.group_id] || 0) + 1
    }

    const result = (groups ?? []).map(g => ({
      id: g.id,
      name: g.name,
      description: g.description,
      memberCount: countMap[g.id] || 0,
      isDefault: g.is_default,
      countryCode: g.country_code,
      tags: g.tags,
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to fetch groups:', error)
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 })
  }
}
