import '@angular/compiler';
import assert from 'node:assert/strict';
import test from 'node:test';
import { DestroyRef, Injector, runInInjectionContext } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { CatalogService, CourseCard } from '../src/app/core/services/catalog.service';
import { CoursesComponent } from '../src/app/features/courses/courses.component';
import { catalogueCategories, filterCatalogue, isPubliclyPriced } from '../src/app/features/courses/catalogue.helpers';

function course(overrides: Partial<CourseCard> = {}): CourseCard {
  return { id: 'course', title: 'AI Governance', slug: 'ai-governance', tagline: '', summary: '', category: 'AI',
    price: 0, durationHours: 8, isFeatured: false, showPrice: true, imageUrl: null, priceLabel: 'Enquire',
    durationLabel: '1 day', tone: 'blue', glyph: 'AI', tag: '', cardText: 'Responsible business adoption', ...overrides };
}
const defaults = { query: '', categories: [] as string[], maxPrice: 1000, sort: 'recommended' as const };

test('recommended results preserve the existing catalogue order', () => {
  const courses = [course({ title: 'Zulu' }), course({ title: 'Alpha' })];
  assert.deepEqual(filterCatalogue(courses, defaults), courses);
});

test('search ignores case and extra spaces and matches words in any order', () => {
  const courses = [course(), course({ title: 'Cloud Administration', category: 'Cloud', cardText: 'Infrastructure' })];
  assert.deepEqual(filterCatalogue(courses, { ...defaults, query: ' GOVERNANCE  ai ' }), [courses[0]]);
  assert.equal(filterCatalogue(courses, { ...defaults, query: 'responsible adoption' }).length, 1);
});

test('category, search and budget filters work together', () => {
  const courses = [course({ price: 500 }), course({ title: 'AI Strategy', price: 1500 }), course({ category: 'Business', price: 300 })];
  assert.deepEqual(filterCatalogue(courses, { ...defaults, query: 'AI', categories: ['AI'], maxPrice: 600 }), [courses[0]]);
});

test('short terms match word prefixes, not letters buried in unrelated words', () => {
  const courses = [course(), course({ title: 'Governance training', category: 'Business', cardText: 'Professional training' })];
  assert.deepEqual(filterCatalogue(courses, { ...defaults, query: 'AI govern' }), [courses[0]]);
  assert.equal(filterCatalogue([course({ title: 'Azure AZ-104', category: 'Cloud' })], { ...defaults, query: 'az-104' }).length, 1);
});

test('an enquiry-only price is never mistaken for a public fee', () => {
  const courses = [course({ price: 500, showPrice: true }), course({ price: 9999, showPrice: false }), course()];
  assert.deepEqual(filterCatalogue(courses, { ...defaults, maxPrice: 100 }), [courses[1], courses[2]]);
  assert.equal(isPubliclyPriced(courses[0]), true);
  assert.equal(isPubliclyPriced(courses[1]), false);
  assert.equal(isPubliclyPriced(courses[2]), false);
});

test('sorting is natural and does not mutate source records or ordering', () => {
  const courses = [course({ title: 'Course 10' }), course({ title: 'Course 2' }), course({ title: 'Alpha' })];
  const before = structuredClone(courses);
  assert.deepEqual(filterCatalogue(courses, { ...defaults, sort: 'title-asc' }).map(c => c.title), ['Alpha', 'Course 2', 'Course 10']);
  assert.deepEqual(filterCatalogue(courses, { ...defaults, sort: 'title-desc' }).map(c => c.title), ['Course 10', 'Course 2', 'Alpha']);
  assert.deepEqual(courses, before);
});

test('category counts include legacy assignments and exclude empty categories', () => {
  const categories = catalogueCategories([{ name: ' AI ' }, { name: 'AI' }, { name: 'Empty' }], [course(), course(), course({ category: 'Business' })]);
  assert.deepEqual(categories, [{ name: 'AI', count: 2 }, { name: 'Business', count: 1 }]);
});

test('empty catalogues and unmatched searches return no results', () => {
  assert.deepEqual(catalogueCategories([], []), []);
  assert.deepEqual(filterCatalogue([], defaults), []);
  assert.deepEqual(filterCatalogue([course()], { ...defaults, query: 'no-such-course' }), []);
});

function component(courses: () => Observable<CourseCard[]>) {
  const injector = Injector.create({ providers: [
    { provide: CatalogService, useValue: { courses, categories: () => throwError(() => new Error('Unavailable category service')) } },
    { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
  ] });
  return runInInjectionContext(injector, () => new CoursesComponent());
}

test('a category lookup failure still leaves courses and category filters usable', () => {
  const page = component(() => of([course()]));
  page.ngOnInit();
  assert.equal(page.loading(), false);
  assert.equal(page.loadError(), false);
  assert.deepEqual(page.categories(), [{ name: 'AI', count: 1 }]);
  assert.equal(page.filtered().length, 1);
  assert.equal(page.hasPublicPrices(), false);
  assert.equal(page.filtersOpen(), false);
});

test('failed catalogue loading shows an error and a retry can recover', () => {
  let calls = 0;
  const page = component(() => ++calls === 1 ? throwError(() => new Error('Offline')) : of([course()]));
  page.ngOnInit();
  assert.equal(page.loadError(), true);
  assert.equal(page.loading(), false);
  page.loadCourses();
  assert.equal(page.loadError(), false);
  assert.equal(page.filtered().length, 1);
});

test('clear filters restores the full catalogue without changing the selected sort', () => {
  const page = component(() => of([course({ price: 450 }), course({ title: 'Cloud', category: 'Cloud' })]));
  page.ngOnInit();
  page.query.set('governance'); page.selectedCategories.set(['AI']); page.maxPrice.set(50); page.sort.set('title-desc');
  assert.equal(page.hasFilters(), true);
  page.resetAll();
  assert.equal(page.hasFilters(), false);
  assert.equal(page.filtered().length, 2);
  assert.equal(page.maxPrice(), 450);
  assert.equal(page.sort(), 'title-desc');
});

test('the phone results action closes the filter panel', () => {
  const page = component(() => of([course()]));
  page.filtersOpen.set(true);
  page.showResults();
  assert.equal(page.filtersOpen(), false);
});
