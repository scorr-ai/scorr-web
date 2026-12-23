'use server'

import { createClient } from '@/lib/supabase/server'

export type SupportFormState =
  | { error?: string; success?: boolean }
  | undefined

export async function submitSupportRequest(
  _state: SupportFormState,
  formData: FormData
): Promise<SupportFormState> {
  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const subject = (formData.get('subject') as string | null)?.trim() ?? ''
  const message = (formData.get('message') as string | null)?.trim() ?? ''

  if (!email || !subject || !message) {
    return { error: 'Please fill in your email, subject, and message.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase.from('support_requests').insert({
    user_id: user?.id ?? null,
    email,
    subject,
    message,
    status: 'open',
  })

  if (error) {
    return { error: 'Could not submit your request. Please try again.' }
  }

  return { success: true }
}
