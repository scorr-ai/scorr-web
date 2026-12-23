import type { SupabaseClient, User } from '@supabase/supabase-js'

/**
 * Records a user sign-in event in `login_events`.
 * Never throws so login flow is never blocked if analytics logging fails.
 */
export async function recordLoginEvent(
  supabase: SupabaseClient,
  user: User | null | undefined,
  provider: string
): Promise<void> {
  if (!user) return

  try {
    await supabase.from('login_events').insert({
      user_id: user.id,
      email: user.email ?? '',
      provider,
    })
  } catch {
    // Non-blocking analytics insert
  }
}
