import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { SupportForm } from './support-form'

export default async function SupportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="text-sm font-medium text-[#0D9488] hover:underline">
            ← Back to Scorr
          </Link>
          {user && (
            <Link href="/dashboard" className="text-sm text-gray-500 hover:text-[#0F172A]">
              Dashboard
            </Link>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-[#0F172A]">Contact Support</h1>
          <p className="mt-1.5 text-sm text-gray-500">
            Found a bug, need help with a topic, or have feedback? Send us a note.
          </p>
          <div className="mt-6">
            <SupportForm defaultEmail={user?.email} />
          </div>
        </div>
      </div>
    </main>
  )
}
