import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { recordLoginEvent } from '@/lib/analytics'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const provider = data.user?.app_metadata?.provider ?? 'oauth'
      await recordLoginEvent(supabase, data.user, provider)
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return to sign-in with an error on failure
  return NextResponse.redirect(`${origin}/auth/sign-in?error=Could+not+complete+sign+in`)
}
