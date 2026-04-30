import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const country = request.nextUrl.searchParams.get('country')

    if (!country) {
      return NextResponse.json(
        { error: 'Country code is required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      const fallbackCities: Record<string, { id: string; name: string; country_code: string }[]> = {
        TZ: [
          { id: 'tz1', name: 'Dar es Salaam', country_code: 'TZ' },
          { id: 'tz2', name: 'Dodoma', country_code: 'TZ' },
          { id: 'tz3', name: 'Arusha', country_code: 'TZ' },
          { id: 'tz4', name: 'Mwanza', country_code: 'TZ' },
          { id: 'tz5', name: 'Zanzibar', country_code: 'TZ' },
        ],
        KE: [
          { id: 'ke1', name: 'Nairobi', country_code: 'KE' },
          { id: 'ke2', name: 'Mombasa', country_code: 'KE' },
          { id: 'ke3', name: 'Kisumu', country_code: 'KE' },
          { id: 'ke4', name: 'Nakuru', country_code: 'KE' },
          { id: 'ke5', name: 'Eldoret', country_code: 'KE' },
        ],
        ZA: [
          { id: 'za1', name: 'Johannesburg', country_code: 'ZA' },
          { id: 'za2', name: 'Cape Town', country_code: 'ZA' },
          { id: 'za3', name: 'Durban', country_code: 'ZA' },
          { id: 'za4', name: 'Pretoria', country_code: 'ZA' },
        ],
        NG: [
          { id: 'ng1', name: 'Lagos', country_code: 'NG' },
          { id: 'ng2', name: 'Abuja', country_code: 'NG' },
          { id: 'ng3', name: 'Port Harcourt', country_code: 'NG' },
          { id: 'ng4', name: 'Ibadan', country_code: 'NG' },
        ],
        IN: [
          { id: 'in1', name: 'Mumbai', country_code: 'IN' },
          { id: 'in2', name: 'Delhi', country_code: 'IN' },
          { id: 'in3', name: 'Bangalore', country_code: 'IN' },
          { id: 'in4', name: 'Chennai', country_code: 'IN' },
        ],
        PH: [
          { id: 'ph1', name: 'Manila', country_code: 'PH' },
          { id: 'ph2', name: 'Cebu City', country_code: 'PH' },
          { id: 'ph3', name: 'Davao', country_code: 'PH' },
          { id: 'ph4', name: 'Quezon City', country_code: 'PH' },
        ],
      }
      return NextResponse.json(fallbackCities[country] || [])
    }

    const { data, error } = await supabaseAdmin
      .from('cities')
      .select('*')
      .eq('country_code', country)
      .order('name')

    if (error) {
      console.error('Failed to fetch cities:', error)
      // Return hardcoded fallback
      const fallbackCities: Record<string, { id: string; name: string; country_code: string }[]> = {
        TZ: [
          { id: 'tz1', name: 'Dar es Salaam', country_code: 'TZ' },
          { id: 'tz2', name: 'Dodoma', country_code: 'TZ' },
          { id: 'tz3', name: 'Arusha', country_code: 'TZ' },
          { id: 'tz4', name: 'Mwanza', country_code: 'TZ' },
          { id: 'tz5', name: 'Zanzibar', country_code: 'TZ' },
        ],
        KE: [
          { id: 'ke1', name: 'Nairobi', country_code: 'KE' },
          { id: 'ke2', name: 'Mombasa', country_code: 'KE' },
          { id: 'ke3', name: 'Kisumu', country_code: 'KE' },
          { id: 'ke4', name: 'Nakuru', country_code: 'KE' },
          { id: 'ke5', name: 'Eldoret', country_code: 'KE' },
        ],
        ZA: [
          { id: 'za1', name: 'Johannesburg', country_code: 'ZA' },
          { id: 'za2', name: 'Cape Town', country_code: 'ZA' },
          { id: 'za3', name: 'Durban', country_code: 'ZA' },
          { id: 'za4', name: 'Pretoria', country_code: 'ZA' },
        ],
        NG: [
          { id: 'ng1', name: 'Lagos', country_code: 'NG' },
          { id: 'ng2', name: 'Abuja', country_code: 'NG' },
          { id: 'ng3', name: 'Port Harcourt', country_code: 'NG' },
          { id: 'ng4', name: 'Ibadan', country_code: 'NG' },
        ],
        IN: [
          { id: 'in1', name: 'Mumbai', country_code: 'IN' },
          { id: 'in2', name: 'Delhi', country_code: 'IN' },
          { id: 'in3', name: 'Bangalore', country_code: 'IN' },
          { id: 'in4', name: 'Chennai', country_code: 'IN' },
        ],
        PH: [
          { id: 'ph1', name: 'Manila', country_code: 'PH' },
          { id: 'ph2', name: 'Cebu City', country_code: 'PH' },
          { id: 'ph3', name: 'Davao', country_code: 'PH' },
          { id: 'ph4', name: 'Quezon City', country_code: 'PH' },
        ],
      }
      return NextResponse.json(fallbackCities[country] || [])
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Failed to fetch cities:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cities' },
      { status: 500 }
    )
  }
}
