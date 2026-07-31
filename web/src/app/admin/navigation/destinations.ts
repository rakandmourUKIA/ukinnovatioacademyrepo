/**
 * Where menu links can point. Kept in one place so the Menus screen and the
 * "Add to menu" shortcut on Site pages agree on a page's public URL.
 */

/** CMS pages that keep their own route instead of living under /p/{slug}. */
export const FIXED_ROUTE_SLUGS = new Set([
  'about',
  'services',
  'consultancy',
  'partner',
  'faq',
  'our-people',
  'contact',
]);

/** Built-in pages, offered as one-click destinations in the link dialog. */
export const FIXED_DESTINATIONS: { label: string; path: string }[] = [
  { label: 'Home', path: '/' },
  { label: 'Courses', path: '/courses' },
  { label: 'Certificates', path: '/certificates' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Consultancy', path: '/consultancy' },
  { label: 'Partner with us', path: '/partner' },
  { label: 'Organisations we serve', path: '/sectors' },
  { label: 'Global presence', path: '/presence' },
  { label: 'Our People', path: '/our-people' },
  { label: 'Visitor map', path: '/visitor-map' },
  { label: 'FAQ', path: '/faq' },
  { label: 'Contact', path: '/contact' },
];

/** The public URL of a CMS page. */
export function publicPathForSlug(slug: string): string {
  return FIXED_ROUTE_SLUGS.has(slug) ? `/${slug}` : `/p/${slug}`;
}
