import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient()
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { crm_type, api_token, company_domain } = body

    if (!crm_type || !api_token) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Save to database
    await supabase.from('connections').upsert({
      user_id: user.id,
      type: 'crm',
      crm_type,
      access_token: api_token,
      metadata: { company_domain },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('CRM connect error:', error)
    return NextResponse.json({ error: 'Failed to connect CRM' }, { status: 500 })
  }
}
