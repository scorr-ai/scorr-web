import { createClient } from '@/lib/supabase/server'
import type { CramPlan } from '@/lib/cram/cram-plan'

function isValidCalendarDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  )
}

export function isValidCramPlanShape(raw: unknown): raw is CramPlan {
  if (!raw || typeof raw !== 'object') return false
  const p = raw as Partial<CramPlan>
  if (
    typeof p.subjectSlug !== 'string' ||
    !p.subjectSlug.trim() ||
    typeof p.unitId !== 'string' ||
    !p.unitId.trim() ||
    typeof p.unitTitle !== 'string' ||
    !p.unitTitle.trim() ||
    typeof p.testDate !== 'string' ||
    !isValidCalendarDate(p.testDate) ||
    !Array.isArray(p.days) ||
    p.days.length < 2 ||
    p.days.length > 14
  ) {
    return false
  }

  const seenDates = new Set<string>()
  const seenIndices = new Set<number>()
  for (let i = 0; i < p.days.length; i++) {
    const d = p.days[i]
    if (
      !d ||
      typeof d !== 'object' ||
      typeof d.dayIndex !== 'number' ||
      d.dayIndex !== i + 1 ||
      typeof d.dateIso !== 'string' ||
      !isValidCalendarDate(d.dateIso) ||
      d.dateIso > p.testDate ||
      seenDates.has(d.dateIso) ||
      seenIndices.has(d.dayIndex) ||
      !Array.isArray(d.lessonIds)
    ) {
      return false
    }
    const isLast = i === p.days.length - 1
    if (isLast && (d.kind !== 'unit-test' || d.dateIso !== p.testDate)) return false
    if (!isLast && d.kind !== 'retrieval') return false
    seenDates.add(d.dateIso)
    seenIndices.add(d.dayIndex)
  }
  return true
}

export async function getActiveCramPlan(
  userId: string,
  subjectSlug: string
): Promise<{ plan: CramPlan | null; tableAvailable: boolean }> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('cram_plans')
    .select('id, subject_slug, unit_id, unit_title, test_date, created_at, plan_json')
    .eq('user_id', userId)
    .eq('subject_slug', subjectSlug)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    return { plan: null, tableAvailable: false }
  }
  if (!data || !isValidCramPlanShape(data.plan_json)) {
    return { plan: null, tableAvailable: true }
  }

  return {
    plan: {
      ...data.plan_json,
      id: data.id,
      subjectSlug: data.subject_slug,
      unitId: data.unit_id,
      unitTitle: data.unit_title,
      testDate: data.test_date,
    },
    tableAvailable: true,
  }
}
