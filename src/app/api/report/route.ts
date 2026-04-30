import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { reporterId, reportedId, reason, description } = await req.json()

    if (!reporterId || !reportedId || !reason) {
      return NextResponse.json(
        { error: 'reporterId, reportedId, and reason are required' },
        { status: 400 }
      )
    }

    if (!['scam', 'harassment', 'fake', 'spam', 'underage', 'other'].includes(reason)) {
      return NextResponse.json(
        { error: 'Invalid reason' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({ success: true })
    }

    const { data, error } = await supabaseAdmin
      .from('reports')
      .insert({
        reporter_id: reporterId,
        reported_id: reportedId,
        reason,
        description: description || null,
      })
      .select()
      .single()

    if (error) {
      console.error('Report creation error:', error)
      return NextResponse.json(
        { error: 'Failed to create report' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, report: data })
  } catch (error) {
    console.error('Report error:', error)
    return NextResponse.json(
      { error: 'Failed to create report' },
      { status: 500 }
    )
  }
}
