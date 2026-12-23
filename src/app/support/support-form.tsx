'use client'

import { useActionState } from 'react'
import { submitSupportRequest, type SupportFormState } from './actions'

export function SupportForm({ defaultEmail }: { defaultEmail?: string }) {
  const [state, action, pending] = useActionState<SupportFormState, FormData>(
    submitSupportRequest,
    undefined
  )

  if (state?.success) {
    return (
      <div className="rounded-xl border border-teal-200 bg-teal-50 p-6 text-center">
        <p className="text-base font-semibold text-[#0F172A]">Request received!</p>
        <p className="mt-1 text-sm text-gray-600">
          Thanks for reaching out. We&apos;ll get back to you at your email soon.
        </p>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-[#0F172A]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          defaultValue={defaultEmail ?? ''}
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-1 focus:ring-[#0D9488]"
        />
      </div>

      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-[#0F172A]">
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          placeholder="Question about a lesson, bug report, or feedback"
          className="mt-1.5 w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-1 focus:ring-[#0D9488]"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-[#0F172A]">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          placeholder="Tell us what you need help with..."
          className="mt-1.5 w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-1 focus:ring-[#0D9488]"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-60"
      >
        {pending ? 'Sending...' : 'Send Support Request'}
      </button>
    </form>
  )
}
