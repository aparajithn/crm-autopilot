import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase'
import { exchangeCodeForTokens } from '@/lib/calendar'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')

  if (!code) {
    return NextResponse.redirect(new URL('/dashboard/connections?error=no_code', request.url))
  }

  try {
    const supabase = createSupabaseServerClient()
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // Exchange code for tokens
    const tokens = await exchangeCodeForTokens(code)

    // Save to database
    await supabase.from('connections').upsert({
      user_id: user.id,
      type: 'calendar',
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
    })

    return NextResponse.redirect(new URL('/dashboard?calendar=connected', request.url))
  } catch (error) {
    console.error('Calendar OAuth error:', error)
    return NextResponse.redirect(new URL('/dashboard/connections?error=calendar_failed', request.url))
  }
}
