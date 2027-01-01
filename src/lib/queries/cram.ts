import { createClient } from '@/lib/supabase/server'
import type { CramPlan } from '@/lib/cram/cram-plan'

export function isValidCramPlanShape(raw: unknown): raw is CramPlan {
  if (!raw || typeof raw !== 'object') return false
  const p = raw as Partial<CramPlan>
  if (
    typeof p.subjectSlug !== 'string' ||
    !p.subjectSlug.trim() ||
    typeof p.unitId !== 'string' ||
    !p.unitId.trim() ||
    typeof p.unitTitle !== 'string' ||
    typeof p.testDate !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(p.testDate) ||
    !Array.isArray(p.days) ||
    p.days.length === 0
  ) {
    return false
  }
  return p.days.every(
    (d) =>
      d &&
      typeof d === 'object' &&
      typeof d.dayIndex === 'number' &&
      typeof d.dateIso === 'string' &&
      (d.kind === 'retrieval' || d.kind === 'unit-test') &&
      Array.isArray(d.lessonIds)
  )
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
