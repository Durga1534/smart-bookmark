import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    )
    
    try {
      await supabase.auth.exchangeCodeForSession(code)
    } catch (error) {
      console.error('Error exchanging code:', error)
      // Still redirect even if there's an error
    }
  }

  // URL to redirect to after sign in process completes
  const redirectUrl = new URL('/', request.url)
  redirectUrl.searchParams.set('from', 'auth_callback')
  return NextResponse.redirect(redirectUrl)
}
