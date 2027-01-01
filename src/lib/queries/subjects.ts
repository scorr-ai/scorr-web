import { createClient } from '@/lib/supabase/server'
import { getCourseStructure, type CourseStructure } from '@/lib/queries/course'

export interface SubjectRow {
  id: string
  slug: string
  title: string
}

/**
 * All subjects in the database, ordered by title.
 * The subjects table has no live / coming-soon flag, so "live" is derived:
 * a subject is live when it has at least one unit with at least one lesson.
 */
export async function listSubjects(): Promise<SubjectRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('subjects')
    .select('id, slug, title')
    .order('title', { ascending: true })
  return (data ?? []) as SubjectRow[]
}

/** Course structures for every live subject (subjects with real lessons). */
export async function getLiveSubjectCourses(userId: string): Promise<CourseStructure[]> {
  const subjects = await listSubjects()
  const courses = await Promise.all(subjects.map((s) => getCourseStructure(s.slug, userId)))
  return courses.filter(
    (c): c is CourseStructure =>
      c !== null && c.units.some((u) => u.lessons.length > 0)
  )
}
