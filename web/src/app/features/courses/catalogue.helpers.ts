import type { ApiCategory, CourseCard } from '../../core/services/catalog.service';

export type CourseSort = 'recommended' | 'title-asc' | 'title-desc';
type CatalogueCourse = Pick<CourseCard, 'title' | 'category' | 'cardText' | 'price' | 'showPrice'>;
const searchSegmenter = new Intl.Segmenter('en', { granularity: 'word' });

function searchWords(text: string): string[] {
  return [...searchSegmenter.segment(text.toLowerCase())].filter(part => part.isWordLike).map(part => part.segment);
}

export function isPubliclyPriced(course: Pick<CourseCard, 'price' | 'showPrice'>): boolean {
  return course.showPrice !== false && course.price > 0;
}

export function filterCatalogue<T extends CatalogueCourse>(courses: readonly T[], filters: {
  query: string; categories: readonly string[]; maxPrice: number; sort: CourseSort;
}): T[] {
  const words = searchWords(filters.query);
  const selected = new Set(filters.categories);
  const matches = courses.filter(course => {
    const text = searchWords(`${course.title} ${course.category} ${course.cardText}`);
    return (!selected.size || selected.has(course.category.trim())) && words.every(word => text.some(part => part.startsWith(word))) &&
      (!isPubliclyPriced(course) || course.price <= filters.maxPrice);
  });
  if (filters.sort !== 'recommended') {
    const direction = filters.sort === 'title-desc' ? -1 : 1;
    matches.sort((a, b) => direction * a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true }));
  }
  return matches;
}

export function catalogueCategories(configured: readonly Pick<ApiCategory, 'name'>[], courses: readonly Pick<CourseCard, 'category'>[]) {
  const counts = new Map<string, number>();
  for (const course of courses) {
    const name = course.category.trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const names = [...new Set(configured.map(category => category.name.trim()))].filter(name => counts.has(name));
  names.push(...[...counts.keys()].filter(name => !names.includes(name)).sort((a, b) => a.localeCompare(b, 'en')));
  return names.map(name => ({ name, count: counts.get(name)! }));
}
