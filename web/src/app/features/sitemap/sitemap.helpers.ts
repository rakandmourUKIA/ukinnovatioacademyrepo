import type { SitemapEntry } from '../../core/services/sitemap.service';

export function groupSitemapCourses(courses: SitemapEntry[]) {
  const groups = new Map<string, { title: string; courses: SitemapEntry[] }>();
  for (const course of courses) {
    const title = course.category?.trim() || 'Other courses';
    const key = title.toLowerCase();
    if (!groups.has(key)) groups.set(key, { title, courses: [] });
    groups.get(key)!.courses.push(course);
  }
  return [...groups.values()]
    .sort((a, b) => a.title.localeCompare(b.title, 'en'))
    .map(group => ({ ...group, courses: [...group.courses].sort((a, b) => a.title.localeCompare(b.title, 'en')) }));
}
