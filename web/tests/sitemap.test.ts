import assert from 'node:assert/strict';
import test from 'node:test';
import type { SitemapEntry } from '../src/app/core/services/sitemap.service';
import { groupSitemapCourses } from '../src/app/features/sitemap/sitemap.helpers';

function course(title: string, category: string | null): SitemapEntry {
  return { title, category, path: '/courses/' + title, lastModifiedUtc: null };
}

test('sitemap handles an empty catalogue', () => {
  assert.deepEqual(groupSitemapCourses([]), []);
});

test('sitemap groups categories without case or whitespace duplicates', () => {
  const groups = groupSitemapCourses([course('Second', ' AI '), course('First', 'ai'), course('Cloud', 'Cloud')]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].title, 'AI');
  assert.deepEqual(groups[0].courses.map(entry => entry.title), ['First', 'Second']);
});

test('uncategorised courses remain visible', () => {
  const groups = groupSitemapCourses([course('Missing', null), course('Blank', ' ')]);
  assert.equal(groups[0].title, 'Other courses');
  assert.equal(groups[0].courses.length, 2);
});

test('sitemap grouping preserves original links and never mutates the source', () => {
  const courses = [course('Zulu', 'AI'), course('Alpha', 'AI')];
  const snapshot = structuredClone(courses);
  const groups = groupSitemapCourses(courses);
  assert.deepEqual(courses, snapshot);
  assert.equal(groups[0].courses[0], courses[1]);
  assert.equal(groups[0].courses[0].path, '/courses/Alpha');
});
