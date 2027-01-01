import { createClient } from '@/lib/supabase/server'
import { getCourseStructure, type CourseStructure } from '@/lib/queries/course'

export interface SubjectRow {
  id: string
  slug: string
  title: string
}

export async function listSubjects(): Promise<{ subjects: SubjectRow[]; dbError: boolean }> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('subjects')
    .select('id, slug, title')
    .order('title', { ascending: true })
  if (error) {
    return { subjects: [], dbError: true }
  }
  return { subjects: (data ?? []) as SubjectRow[], dbError: false }
}

/** Course structures for every live subject (subjects with real lessons). */
export async function getLiveSubjectCourses(
  userId: string
): Promise<{ courses: CourseStructure[]; dbError: boolean }> {
  const { subjects, dbError } = await listSubjects()
  if (dbError) return { courses: [], dbError: true }
  const courses = await Promise.all(subjects.map((s) => getCourseStructure(s.slug, userId)))
  return {
    courses: courses.filter(
      (c): c is CourseStructure =>
        c !== null && c.units.some((u) => u.lessons.length > 0)
    ),
    dbError: false,
  }
}
