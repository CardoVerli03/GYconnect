import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

function mapProfileToCamelCase(row: Record<string, unknown>) {
  return {
    id: row.id,
    username: row.username,
    firstName: row.first_name,
    age: row.age,
    countryCode: row.country_code,
    cityId: row.city_id,
    cityName: row.city_name,
    countryName: row.country_name,
    position: row.position,
    lookingFor: row.looking_for,
    vibes: row.vibes,
    bio: row.bio,
    moodStatus: row.mood_status,
    profileTags: row.profile_tags,
    avatarUrl: row.avatar_url,
    isProfileComplete: row.is_profile_complete,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json({
        id: userId,
        username: null,
        firstName: null,
        age: null,
        countryCode: null,
        cityId: null,
        cityName: null,
        countryName: null,
        position: null,
        lookingFor: null,
        vibes: [],
        bio: null,
        moodStatus: null,
        profileTags: [],
        avatarUrl: null,
        isProfileComplete: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }

    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
      }
      throw error
    }

    return NextResponse.json(mapProfileToCamelCase(profile))
  } catch (error) {
    console.error('Failed to fetch profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { userId, ...fields } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured) {
      // Build a local profile response from the update fields
      const result: Record<string, unknown> = {
        id: userId,
        username: fields.username ?? null,
        firstName: fields.firstName ?? null,
        age: fields.age ?? null,
        countryCode: fields.countryCode ?? null,
        cityId: fields.cityId ?? null,
        cityName: fields.cityName ?? null,
        countryName: fields.countryName ?? null,
        position: fields.position ?? null,
        lookingFor: fields.lookingFor ?? null,
        vibes: fields.vibes ?? [],
        bio: fields.bio ?? null,
        moodStatus: fields.moodStatus ?? null,
        profileTags: fields.profileTags ?? [],
        avatarUrl: null,
        isProfileComplete: !!(fields.firstName && fields.age && fields.countryCode && fields.position),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      return NextResponse.json(result)
    }

    // 1. camelCase to snake_case mapping for allowed fields
    const allowedFields: Record<string, string> = {
      username: 'username',
      firstName: 'first_name',
      age: 'age',
      countryCode: 'country_code',
      cityId: 'city_id',
      cityName: 'city_name',
      countryName: 'country_name',
      position: 'position',
      lookingFor: 'looking_for',
      vibes: 'vibes',
      bio: 'bio',
      moodStatus: 'mood_status',
      profileTags: 'profile_tags',
    }

    const updateData: Record<string, unknown> = {}

    for (const [camelKey, snakeKey] of Object.entries(allowedFields)) {
      if (camelKey in fields) {
        updateData[snakeKey] = fields[camelKey]
      }
    }

    // 2. Check if all required profile fields are filled after this update
    // Merge current values with updates to check completeness
    const { data: currentProfile, error: fetchError } = await supabaseAdmin
      .from('profiles')
      .select('first_name, age, country_code, position')
      .eq('id', userId)
      .single()

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
      }
      throw fetchError
    }

    // Determine the final values after the update
    const finalFirstName = 'first_name' in updateData ? updateData.first_name : currentProfile.first_name
    const finalAge = 'age' in updateData ? updateData.age : currentProfile.age
    const finalCountryCode = 'country_code' in updateData ? updateData.country_code : currentProfile.country_code
    const finalPosition = 'position' in updateData ? updateData.position : currentProfile.position

    const isProfileComplete =
      finalFirstName !== null && finalFirstName !== '' &&
      finalAge !== null && finalAge !== undefined &&
      finalCountryCode !== null && finalCountryCode !== '' &&
      finalPosition !== null && finalPosition !== ''

    updateData.is_profile_complete = isProfileComplete
    updateData.updated_at = new Date().toISOString()

    // 3. Update the profiles row
    const { data: updatedProfile, error: updateError } = await supabaseAdmin
      .from('profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single()

    if (updateError) throw updateError

    // 4. Return the updated profile
    return NextResponse.json(mapProfileToCamelCase(updatedProfile))
  } catch (error) {
    console.error('Failed to update profile:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
