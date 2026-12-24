import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, Atom, BookOpen, Calculator, Code2, FlaskConical, Dna, BarChart3, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/auth/actions'

export const dynamic = 'force-dynamic'

const COMING_SOON_SUBJECTS = [
  {
    slug: 'ap-physics-2',
    title: 'AP Physics 2',
    description: 'Thermodynamics, electricity & magnetism, optics, and modern physics.',
    icon: Atom,
    accent: 'bg-indigo-50 text-indigo-600',
  },
  {
    slug: 'ap-chemistry',
    title: 'AP Chemistry',
    description: 'Atomic structure, bonding, kinetics, equilibrium, and thermodynamics.',
    icon: FlaskConical,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    slug: 'ap-calculus-ab',
    title: 'AP Calculus AB',
    description: 'Limits, derivatives, integrals, and the Fundamental Theorem of Calculus.',
    icon: Calculator,
    accent: 'bg-amber-50 text-amber-600',
  },
  {
    slug: 'ap-biology',
    title: 'AP Biology',
    description: 'Cellular energetics, genetics, evolution, and ecological systems.',
    icon: Dna,
    accent: 'bg-rose-50 text-rose-600',
  },
  {
    slug: 'ap-computer-science-a',
    title: 'AP Computer Science A',
    description: 'Object-oriented Java programming, data structures, and algorithms.',
    icon: Code2,
    accent: 'bg-sky-50 text-sky-600',
  },
  {
    slug: 'ap-statistics',
    title: 'AP Statistics',
    description: 'Exploring data, probability, sampling distributions, and inference.',
    icon: BarChart3,
    accent: 'bg-violet-50 text-violet-600',
  },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/sign-in')

  const [{ data: subjects }, { data: progressRows }] = await Promise.all([
    supabase
      .from('subjects')
      .select(`
        id, slug, title, description, ap_exam_date,
        units (
          id, order_num,
          lessons ( id, order_num )
        )
      `)
      .order('title'),
    supabase
      .from('progress')
      .select('lesson_id, completed, xp_earned')
      .eq('user_id', user.id),
  ])

  const completedSet = new Set(
    (progressRows ?? []).filter(p => p.completed).map(p => p.lesson_id)
  )
  const totalXp = (progressRows ?? []).reduce((sum, p) => sum + (p.xp_earned ?? 0), 0)
  const liveSlugs = new Set((subjects ?? []).map(s => s.slug))
  const upcomingSubjects = COMING_SOON_SUBJECTS.filter(s => !liveSlugs.has(s.slug))

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Top nav */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <span className="text-lg font-bold text-slate-800">Scorr</span>
        <div className="flex items-center gap-4">
          <a href="/support" className="text-sm text-slate-500 hover:text-slate-800">
            Support
          </a>
          <span className="text-sm text-slate-500">{user.email}</span>
          <form action={signOut}>
            <button
              type="submit"
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        {/* Header + Quick Stats */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your AP Subjects</h1>
            <p className="text-slate-500 text-sm mt-1">
              Choose a subject to view units, interactive simulations, practice questions, and past FRQs.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 border border-teal-100 px-4 py-2 text-center">
              <p className="text-[11px] font-medium text-teal-700">Completed</p>
              <p className="text-sm font-bold text-teal-800">{completedSet.size} lessons</p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-100 px-4 py-2 text-center">
              <p className="text-[11px] font-medium text-amber-700">Total XP</p>
              <p className="text-sm font-bold text-amber-800">⭐ {totalXp}</p>
            </div>
          </div>
        </div>

        {/* Live Subjects */}
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Available Now
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(subjects ?? []).map((subj) => {
              const sortedUnits = [...(subj.units ?? [])].sort((a, b) => a.order_num - b.order_num)
              const orderedLessons = sortedUnits.flatMap(u =>
                [...(u.lessons ?? [])]
                  .sort((a, b) => a.order_num - b.order_num)
                  .map(l => ({ unitId: u.id, lessonId: l.id }))
              )
              const doneCount = orderedLessons.filter(l => completedSet.has(l.lessonId)).length
              const pct = orderedLessons.length > 0 ? Math.round((doneCount / orderedLessons.length) * 100) : 0
              const nextTarget =
                orderedLessons.find(l => !completedSet.has(l.lessonId)) ?? orderedLessons[0]
              const targetHref = nextTarget
                ? `/learn/${subj.slug}/${nextTarget.unitId}/${nextTarget.lessonId}`
                : `/dashboard`

              return (
                <Link
                  key={subj.id}
                  href={targetHref}
                  className="group relative flex flex-col justify-between rounded-2xl border border-teal-200/80 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        Live
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-teal-700">
                      {subj.title}
                    </h3>
                    {subj.description && (
                      <p className="mt-1.5 text-sm text-slate-500 line-clamp-2">
                        {subj.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{sortedUnits.length} units · {orderedLessons.length} lessons</span>
                      <span className="font-semibold text-teal-700">{pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-teal-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1 text-sm font-semibold text-teal-600">
                      <span>{doneCount > 0 ? 'Continue Learning' : 'Start Learning'}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Coming Soon Subjects */}
        {upcomingSubjects.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Coming Soon
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingSubjects.map((subj) => {
                const Icon = subj.icon
                return (
                  <div
                    key={subj.slug}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 p-6 opacity-85"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${subj.accent}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                          <Clock className="h-3 w-3" />
                          Coming Soon
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-slate-800">
                        {subj.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-500">
                        {subj.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 text-xs font-medium text-slate-400">
                      In development
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
