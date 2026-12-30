import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supabase = await createClient()
    const { count, error } = await supabase
      .from('subjects')
      .select('*', { count: 'exact', head: true })

    if (error) {
      return Response.json({ ok: false, error: error.message }, { status: 500 })
    }

    return Response.json({ ok: true, subjects: count ?? 0 })
  } catch {
    return Response.json({ ok: false }, { status: 500 })
  }
}
