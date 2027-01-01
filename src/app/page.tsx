import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Check,
  Crosshair,
  Flame,
  Gauge,
  Lightbulb,
  Map,
  MousePointerClick,
  Notebook,
  Swords,
  Target,
  Timer,
  TrendingUp,
  Zap,
} from 'lucide-react'

const DESCRIPTION =
  'Scorr is AP Physics 1 score training: a personalized 7-minute daily mission, a predicted AP score estimate, a mastery map, and a mistake notebook that brings weak topics back until they stick.'

export const metadata: Metadata = {
  title: 'Scorr — Know your AP Physics 1 score. Train 7 minutes a day.',
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Scorr — Know your score. Train 7 minutes a day. Watch it move.',
    description: DESCRIPTION,
    url: '/',
    siteName: 'Scorr',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Scorr — AP Physics 1 score training',
    description: DESCRIPTION,
  },
}

const SIGN_UP = '/auth/sign-up'
const SIGN_IN = '/auth/sign-in'

function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="grid h-9 w-9 place-items-center rounded-[11px] text-[1.05rem] font-black text-white"
        style={{ background: 'linear-gradient(135deg, var(--teal-bright), var(--violet))' }}
      >
        S
      </span>
      <span className="text-[1.35rem] font-black tracking-tight">Scorr</span>
    </span>
  )
}

function PreviewCard() {
  const mastery = [
    { topic: '1.A Position & displacement', pct: 82 },
    { topic: '1.B Velocity & speed', pct: 64 },
    { topic: '1.C Acceleration', pct: 41 },
  ]
  return (
    <figure
      aria-label="Example preview of the Scorr home screen"
      className="relative mx-auto w-full max-w-[560px]"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[36px] opacity-60 blur-2xl"
        style={{
          background:
            'linear-gradient(135deg, color-mix(in srgb, var(--teal-bright) 34%, transparent), color-mix(in srgb, var(--violet) 30%, transparent))',
        }}
      />
      <div className="scorr-card relative !rounded-[28px] !p-4 sm:!p-5">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <span className="text-[0.82rem] font-extrabold uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
            Your training home
          </span>
          <span
            className="rounded-full px-2.5 py-1 text-[0.72rem] font-extrabold uppercase tracking-wide"
            style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}
          >
            Example preview
          </span>
        </div>

        <div className="scorr-score-card !rounded-[22px]">
          <div className="relative z-[1] flex items-start justify-between gap-4">
            <div>
              <p className="scorr-eyebrow" style={{ color: '#5eead4' }}>
                AP Physics 1 · predicted score
              </p>
              <p className="mt-1 flex items-baseline gap-2.5">
                <span className="text-[4rem] font-black leading-none">3</span>
                <span aria-hidden="true" className="text-[1.5rem] font-black" style={{ color: '#5eead4' }}>
                  →
                </span>
                <span className="text-[2.2rem] font-black leading-none" style={{ color: '#5eead4' }}>
                  4
                </span>
                <span className="max-w-[13ch] text-[0.85rem] font-semibold leading-tight" style={{ color: 'var(--on-navy-muted)' }}>
                  within reach by May
                </span>
              </p>
            </div>
            <span
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.85rem] font-extrabold"
              style={{ background: 'rgba(255,178,36,0.16)', color: '#ffb224' }}
            >
              <Flame className="h-4 w-4" aria-hidden="true" /> 6
            </span>
          </div>
          <div className="relative z-[1] mt-4 flex gap-1.5" aria-hidden="true">
            {[100, 100, 62, 0, 0].map((fill, i) => (
              <span key={i} className="h-2.5 flex-1 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.16)' }}>
                <span className="block h-full rounded-full" style={{ width: `${fill}%`, background: '#2dd4bf' }} />
              </span>
            ))}
          </div>
          <p className="relative z-[1] mt-2.5 text-[0.8rem]" style={{ color: 'var(--on-navy-muted)' }}>
            An estimate from your practice — it sharpens every time you train.
          </p>
        </div>

        <div
          className="mt-3.5 rounded-[22px] border p-4 sm:p-5"
          style={{ background: 'var(--card2)', borderColor: 'var(--line)' }}
        >
          <p className="scorr-eyebrow">Today&apos;s mission · ~7 min</p>
          <p className="mt-1.5 text-[1.15rem] font-extrabold leading-snug">
            Fix the distance vs displacement swap
          </p>
          <p className="mt-1 text-[0.92rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
            Topic 1.A · resurfaced from your mistake notebook, because that&apos;s
            where your next point is hiding.
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {['Predict', 'Simulation challenge', 'Quick checks', 'FRQ boss'].map((step) => (
              <span key={step} className="scorr-chip !py-1.5">
                {step}
              </span>
            ))}
          </div>
        </div>

        <div className="px-1 pb-1 pt-4">
          <p className="mb-2.5 flex items-center gap-2 text-[0.85rem] font-extrabold">
            <Map className="h-4 w-4" style={{ color: 'var(--teal)' }} aria-hidden="true" />
            Unit 1 mastery map
          </p>
          <ul className="space-y-2.5">
            {mastery.map((row) => (
              <li key={row.topic} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
                <span className="text-[0.88rem] font-semibold">{row.topic}</span>
                <span className="scorr-mono text-[0.82rem] font-bold" style={{ color: 'var(--muted)' }}>
                  {row.pct}%
                </span>
                <span className="col-span-2 h-2 overflow-hidden rounded-full" style={{ background: 'var(--line)' }} aria-hidden="true">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${row.pct}%`,
                      background: row.pct >= 70 ? 'var(--teal-bright)' : row.pct >= 50 ? 'var(--amber)' : 'var(--coral)',
                    }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-[0.82rem] font-medium" style={{ color: 'var(--muted)' }}>
        Example data, shown so you can see the idea. Your score starts with your first check.
      </figcaption>
    </figure>
  )
}

const MISSION_STEPS = [
  {
    icon: Lightbulb,
    tint: 'var(--amber-soft)',
    color: 'var(--amber)',
    title: 'Predict first',
    body: 'One quick call before the explanation. Getting it wrong on purpose is where the learning sticks.',
  },
  {
    icon: BookOpen,
    tint: 'var(--mint)',
    color: 'var(--teal)',
    title: 'Concept bites',
    body: 'Short cards, one idea at a time. No textbook wall, no 40-minute video to half-watch.',
  },
  {
    icon: MousePointerClick,
    tint: 'var(--violet-soft)',
    color: 'var(--violet)',
    title: 'Simulation challenge',
    body: 'Drag, launch, and hit the target yourself — displacement 0 m, distance 16 m. Feel it, then name it.',
  },
  {
    icon: Crosshair,
    tint: 'var(--mint)',
    color: 'var(--teal)',
    title: 'Quick checks',
    body: 'AP-style questions with a hint ladder. Miss one and Scorr names the exact mistake, not just “wrong.”',
  },
  {
    icon: Swords,
    tint: 'var(--coral-soft)',
    color: 'var(--coral)',
    title: 'FRQ boss',
    body: 'A free-response question graded point by point against the real AP rubric, so you see which points you earned and why.',
  },
  {
    icon: TrendingUp,
    tint: 'var(--green-soft)',
    color: 'var(--green)',
    title: 'Score moves',
    body: 'Mastery, XP, streak, and your predicted score update. Weak spots go in the notebook and come back later.',
  },
]

const UNIT_ONE = [
  'Position, Displacement & Distance',
  'Velocity & Speed',
  'Acceleration',
  'The 4 Kinematic Equations',
  'Projectile Motion',
]

const UNIT_TWO = [
  'Systems & Center of Mass',
  'Forces & Free-Body Diagrams',
  "Newton's Third Law",
  "Newton's First & Second Laws",
  'Friction, Springs & Circular Motion',
]

const COMING_SOON = [
  'AP Physics 2',
  'AP Chemistry',
  'AP Calculus AB',
  'AP Biology',
  'AP Computer Science A',
  'AP Statistics',
]

const FAQS = [
  {
    q: 'Is my predicted score a guarantee?',
    a: 'No — and be suspicious of anyone who promises one. It is an estimate built from your actual practice: which topics you have mastered, which mistakes keep repeating, and how your FRQ answers score against the rubric. The more you train, the sharper it gets. Think of it as a live read on where you stand, not a promise about May.',
  },
  {
    q: 'How much time does it take each day?',
    a: 'About 7 minutes. One mission, built around the topic that matters most for your score right now. Short enough to do daily, focused enough to actually move something.',
  },
  {
    q: 'Which subject is live?',
    a: 'AP Physics 1, starting with Unit 1 Kinematics and Unit 2 Force & Translational Dynamics — 5 lessons each. More subjects are on the way, but physics first, done properly.',
  },
  {
    q: 'Is Scorr free?',
    a: 'Yes, free to start while we grow — no credit card to sign up. If that ever changes, you will hear it from us plainly, not discover it on a bill.',
  },
  {
    q: 'Do I chat with a tutor?',
    a: 'No chat window, no “ask me anything.” Scorr is training, not conversation: predict, try the simulation, answer checks, get your FRQ graded, and see exactly which mistake cost you the point. Hints are there when you are stuck, one rung at a time.',
  },
  {
    q: 'What is the mistake notebook?',
    a: 'Every recurring error — like swapping distance and displacement — is saved with the topic it belongs to. Future missions resurface it until you stop making it. That is the whole trick: fix the leaks, and the score follows.',
  },
  {
    q: 'What if the exam is close?',
    a: 'Turn on cram mode and your next missions target one unit at a time, weakest topics first, with an FRQ boss in the mix. You can turn it off whenever you like.',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* NAV */}
      <header
        className="sticky top-0 z-50 border-b backdrop-blur-md"
        style={{
          background: 'color-mix(in srgb, var(--bg) 84%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-[var(--public-max)] items-center gap-3 px-4 py-2.5 sm:px-6">
          <Link href="/" aria-label="Scorr home" className="shrink-0 rounded-xl">
            <Logo />
          </Link>
          <nav aria-label="Homepage" className="ml-4 hidden items-center gap-1 lg:flex">
            {[
              ['How it works', '#how-it-works'],
              ['Inside a mission', '#inside-a-mission'],
              ['Coverage', '#coverage'],
              ['FAQ', '#faq'],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-[0.95rem] font-bold"
                style={{ color: 'var(--muted)' }}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href={SIGN_IN}
              className="inline-flex min-h-[44px] items-center rounded-[14px] px-3.5 text-[0.95rem] font-extrabold sm:px-4"
              style={{ color: 'var(--ink)' }}
            >
              Sign in
            </Link>
            <Link href={SIGN_UP} className="scorr-btn !min-h-[44px] !px-4 !py-2.5 !text-[0.95rem] sm:!px-5">
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="mx-auto max-w-[var(--public-max)] px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:pb-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="scorr-chip !px-3.5 !py-2 !text-[0.85rem]" style={{ color: 'var(--teal)' }}>
                <Zap className="h-4 w-4" aria-hidden="true" />
                AP Physics 1 · score training, not another course
              </p>
              <h1 className="mt-5 text-[2.6rem] font-black leading-[1.04] tracking-tight sm:text-[3.4rem] lg:text-[3.9rem]">
                Know your score.
                <br />
                Train <span style={{ color: 'var(--teal)' }}>7 minutes</span> a day.
                <br />
                Watch it move.
              </h1>
              <p className="mt-5 max-w-[54ch] text-[1.12rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>
                Scorr gives you one personalized mission a day, built from the
                topics and mistakes actually holding your AP Physics 1 score
                down — and a predicted score estimate that updates as you fix
                them. No endless videos. No guessing where you stand.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={SIGN_UP} className="scorr-btn">
                  Start my free 7-minute check
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <a href="#how-it-works" className="scorr-btn scorr-btn-ghost">
                  See how it works
                </a>
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.92rem] font-bold" style={{ color: 'var(--muted)' }}>
                {['Free to start', 'No credit card', 'First score estimate in ~7 minutes'].map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4" style={{ color: 'var(--teal)' }} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <PreviewCard />
          </div>
        </section>

        {/* THE SHIFT */}
        <section aria-labelledby="shift-heading" className="mx-auto max-w-[var(--public-max)] px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="scorr-card">
              <p className="scorr-eyebrow" style={{ color: 'var(--coral)' }}>
                The usual way
              </p>
              <h2 id="shift-heading" className="mt-2 text-[1.7rem] font-black leading-tight">
                Study more. Hope it shows up in May.
              </h2>
              <ul className="mt-4 space-y-3 text-[1rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>
                <li>Rewatching lessons you already understand, because they feel safe.</li>
                <li>Practicing random problems with no idea which topics cost you points.</li>
                <li>Losing FRQ points for reasons nobody ever shows you.</li>
                <li>Finding out your score on exam day — the worst possible time.</li>
              </ul>
            </div>
            <div
              className="scorr-card"
              style={{
                background: 'linear-gradient(160deg, var(--mint), var(--card) 62%)',
                borderColor: 'color-mix(in srgb, var(--teal-bright) 45%, var(--line))',
              }}
            >
              <p className="scorr-eyebrow">The Scorr way</p>
              <h2 className="mt-2 text-[1.7rem] font-black leading-tight">
                Train the exam, one leak at a time.
              </h2>
              <ul className="mt-4 space-y-3 text-[1rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>
                <li>One daily mission aimed at your weakest topic, not the next chapter.</li>
                <li>Every mistake named, saved, and brought back until it stops repeating.</li>
                <li>FRQs graded against the real rubric, point by point.</li>
                <li>A predicted score you can watch — and a map of what moves it next.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" aria-labelledby="how-heading" className="mx-auto max-w-[var(--public-max)] scroll-mt-24 px-4 pb-16 sm:px-6 lg:pb-20">
          <p className="scorr-eyebrow">How it works</p>
          <h2 id="how-heading" className="mt-2 max-w-[22ch] text-[2rem] font-black leading-tight sm:text-[2.4rem]">
            Seven minutes. Three moves. Every day.
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Gauge,
                n: '1',
                title: 'Take the 7-minute check',
                body: 'A short diagnostic across AP Physics 1 topics. You get your first predicted score estimate and a mastery map that shows exactly where you stand.',
              },
              {
                icon: Target,
                n: '2',
                title: 'Train today’s mission',
                body: 'Each day, one mission targets the weak topic or repeating mistake with the most points in it. Predict, simulate, answer, face the FRQ boss.',
              },
              {
                icon: TrendingUp,
                n: '3',
                title: 'Watch the estimate move',
                body: 'Mastery rises, notebook mistakes get crossed off, and your predicted score updates. Streaks and XP keep the daily habit alive.',
              },
            ].map((step) => (
              <li key={step.n} className="scorr-card relative">
                <span
                  aria-hidden="true"
                  className="scorr-mono absolute right-5 top-4 text-[2.4rem] font-black leading-none"
                  style={{ color: 'var(--line)' }}
                >
                  {step.n}
                </span>
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl"
                  style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                >
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[1.25rem] font-extrabold">{step.title}</h3>
                <p className="mt-2 leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* INSIDE A MISSION */}
        <section id="inside-a-mission" aria-labelledby="inside-heading" className="mx-auto max-w-[var(--public-max)] scroll-mt-24 px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="scorr-eyebrow">Inside a mission</p>
              <h2 id="inside-heading" className="mt-2 max-w-[24ch] text-[2rem] font-black leading-tight sm:text-[2.4rem]">
                A game loop, built like the exam.
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 text-[0.95rem] font-bold" style={{ color: 'var(--muted)' }}>
              <Timer className="h-5 w-5" style={{ color: 'var(--teal)' }} aria-hidden="true" />
              Steps adapt to the topic — about 7 minutes end to end.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MISSION_STEPS.map((step) => (
              <article key={step.title} className="scorr-card">
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl"
                  style={{ background: step.tint, color: step.color }}
                >
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[1.2rem] font-extrabold">{step.title}</h3>
                <p className="mt-2 leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {step.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <article className="scorr-card">
              <p className="scorr-eyebrow inline-flex items-center gap-2">
                <Notebook className="h-4 w-4" aria-hidden="true" /> Mistake notebook
              </p>
              <h3 className="mt-2 text-[1.45rem] font-black leading-tight">
                Your mistakes get a rematch. You win it.
              </h3>
              <p className="mt-3 leading-relaxed" style={{ color: 'var(--muted)' }}>
                Sign errors, swapped quantities, missing justification on FRQs —
                Scorr saves the pattern, not just the wrong answer, then builds
                it into a future mission. Cross it off by getting it right when
                it counts.
              </p>
            </article>
            <article className="scorr-card">
              <p className="scorr-eyebrow inline-flex items-center gap-2">
                <Map className="h-4 w-4" aria-hidden="true" /> Mastery map + cram mode
              </p>
              <h3 className="mt-2 text-[1.45rem] font-black leading-tight">
                See every topic. Attack the weakest first.
              </h3>
              <p className="mt-3 leading-relaxed" style={{ color: 'var(--muted)' }}>
                Units and topics light up as you master them, so “am I ready?”
                has an answer you can point at. Exam close? Cram mode aims your
                next missions at one unit, weakest topics first.
              </p>
            </article>
          </div>
        </section>

        {/* COVERAGE */}
        <section id="coverage" aria-labelledby="coverage-heading" className="mx-auto max-w-[var(--public-max)] scroll-mt-24 px-4 pb-16 sm:px-6 lg:pb-20">
          <p className="scorr-eyebrow">What&apos;s live</p>
          <h2 id="coverage-heading" className="mt-2 max-w-[26ch] text-[2rem] font-black leading-tight sm:text-[2.4rem]">
            AP Physics 1 first. Done properly.
          </h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {[
              { unit: 'Unit 1 · Kinematics', badge: 'Start here', lessons: UNIT_ONE },
              { unit: 'Unit 2 · Force & Translational Dynamics', badge: 'Live', lessons: UNIT_TWO },
            ].map((unit) => (
              <article key={unit.unit} className="scorr-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-[1.3rem] font-extrabold">{unit.unit}</h3>
                  <span
                    className="rounded-full px-3 py-1 text-[0.78rem] font-extrabold uppercase tracking-wide"
                    style={{ background: 'var(--mint)', color: 'var(--teal)' }}
                  >
                    {unit.badge}
                  </span>
                </div>
                <ol className="mt-4 space-y-1">
                  {unit.lessons.map((lesson, i) => (
                    <li
                      key={lesson}
                      className="flex items-center gap-3 rounded-xl px-2 py-2.5"
                      style={i > 0 ? { borderTop: '1px solid var(--line)' } : undefined}
                    >
                      <span
                        aria-hidden="true"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.85rem] font-extrabold"
                        style={{ background: 'var(--card2)', color: 'var(--muted)' }}
                      >
                        {i + 1}
                      </span>
                      <span className="font-bold">{lesson}</span>
                      <span className="ml-auto text-[0.85rem] font-bold" style={{ color: 'var(--muted)' }}>
                        ~7 min
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
          <p className="mt-7 text-[0.95rem] font-bold" style={{ color: 'var(--muted)' }}>
            More subjects on the way — not live yet:
          </p>
          <ul className="mt-3 flex flex-wrap gap-2.5" aria-label="Subjects coming soon">
            {COMING_SOON.map((subject) => (
              <li key={subject} className="scorr-chip !px-4 !py-2.5 !text-[0.92rem]" style={{ color: 'var(--ink)' }}>
                {subject}
                <span style={{ color: 'var(--muted)' }}>· coming soon</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.92rem] font-medium" style={{ color: 'var(--muted)' }}>
            Study squads are coming too. For now, it&apos;s you vs. yesterday&apos;s score.
          </p>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-heading" className="mx-auto max-w-[860px] scroll-mt-24 px-4 pb-16 sm:px-6 lg:pb-20">
          <p className="scorr-eyebrow text-center">Honest answers</p>
          <h2 id="faq-heading" className="mt-2 text-center text-[2rem] font-black leading-tight sm:text-[2.4rem]">
            Before you start
          </h2>
          <div className="mt-8 space-y-3.5">
            {FAQS.map((item) => (
              <details key={item.q} className="scorr-card group !p-0">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1.05rem] font-extrabold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[1.1rem] font-black transition-transform group-open:rotate-45"
                    style={{ background: 'var(--card2)', color: 'var(--teal)' }}
                  >
                    +
                  </span>
                </summary>
                <p className="px-5 pb-5 leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section aria-labelledby="cta-heading" className="mx-auto max-w-[var(--public-max)] px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="scorr-score-card !rounded-[28px] !px-6 !py-12 text-center sm:!px-10">
            <div className="relative z-[1] mx-auto max-w-[680px]">
              <p className="scorr-eyebrow" style={{ color: '#5eead4' }}>
                AP Physics 1 · free to start
              </p>
              <h2 id="cta-heading" className="mt-3 text-[2.1rem] font-black leading-tight sm:text-[2.7rem]">
                Your first score estimate is 7 minutes away.
              </h2>
              <p className="mx-auto mt-4 max-w-[52ch] text-[1.05rem] font-medium leading-relaxed" style={{ color: 'var(--on-navy-muted)' }}>
                Take the check, see where you stand, and get tomorrow&apos;s
                mission built from your weakest topic. That&apos;s the whole
                pitch — the number does the convincing.
              </p>
              <Link href={SIGN_UP} className="scorr-btn mt-7">
                Start my free 7-minute check
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <p className="mt-4 text-[0.9rem] font-semibold" style={{ color: 'var(--on-navy-muted)' }}>
                No credit card · Estimate, not a guarantee · Built for the May exam
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t" style={{ borderColor: 'var(--line)' }}>
        <div className="mx-auto flex max-w-[var(--public-max)] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-[38ch] text-[0.92rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>
              Know your score. Train 7 minutes a day. Watch it move.
            </p>
            <p className="mt-3 text-[0.82rem] font-medium" style={{ color: 'var(--muted)' }}>
              © 2026 Scorr. Predicted scores are estimates from practice, not guarantees.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-2 gap-y-1">
            {[
              ['How it works', '#how-it-works'],
              ['Inside a mission', '#inside-a-mission'],
              ['Coverage', '#coverage'],
              ['FAQ', '#faq'],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-[0.95rem] font-bold"
                style={{ color: 'var(--muted)' }}
              >
                {label}
              </a>
            ))}
            <Link
              href="/support"
              className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-[0.95rem] font-bold"
              style={{ color: 'var(--muted)' }}
            >
              Support
            </Link>
            <Link
              href={SIGN_IN}
              className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-[0.95rem] font-bold"
              style={{ color: 'var(--muted)' }}
            >
              Sign in
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
