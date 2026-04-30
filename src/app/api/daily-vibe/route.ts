import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'
import { DAILY_VIBE_QUESTIONS } from '@/lib/types'

// Simple daily question rotation based on day of year
function getDailyQuestion(): string {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  )
  return DAILY_VIBE_QUESTIONS[dayOfYear % DAILY_VIBE_QUESTIONS.length]
}

// GET: Fetch today's daily vibe question and user's answer if any
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get('userId')
    const question = getDailyQuestion()

    if (!isSupabaseConfigured) {
      return NextResponse.json({ question, userAnswer: null })
    }

    let userAnswer: string | null = null
    if (userId) {
      const { data } = await supabaseAdmin
        .from('daily_vibes')
        .select('answer, created_at')
        .eq('user_id', userId)
        .gte('created_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString())
        .maybeSingle()
      userAnswer = data?.answer || null
    }

    return NextResponse.json({ question, userAnswer })
  } catch (error) {
    console.error('Daily vibe error:', error)
    return NextResponse.json({ question: getDailyQuestion(), userAnswer: null })
  }
}

// POST: Submit answer to daily vibe
export async function POST(req: NextRequest) {
  try {
    const { userId, answer } = await req.json()
    if (!userId || !answer) {
      return NextResponse.json(
        { error: 'userId and answer required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({ success: true })
    }

    const question = getDailyQuestion()
    const today = new Date()
    const expiresAt = new Date(today.getTime() + 24 * 60 * 60 * 1000)

    const { data, error } = await supabaseAdmin
      .from('daily_vibes')
      .upsert(
        {
          user_id: userId,
          question,
          answer,
          expires_at: expiresAt.toISOString(),
          created_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,created_at' }
      )
      .select()
      .single()

    if (error) {
      console.error('Daily vibe save error:', error)
      return NextResponse.json({ success: false }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Daily vibe error:', error)
    return NextResponse.json(
      { error: 'Failed to save daily vibe' },
      { status: 500 }
    )
  }
}
