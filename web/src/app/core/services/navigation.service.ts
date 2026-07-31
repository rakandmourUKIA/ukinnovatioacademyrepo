import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of, map, catchError, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface NavLink {
  id: string;
  label: string;
  path: string;
  location: 'header' | 'footer' | string;
  group: string | null;
  sortOrder: number;
  isVisible: boolean;
  opensInNewTab: boolean;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

/**
 * What the header/footer showed before menus became CMS-managed. Used when the
 * API is unreachable or returns nothing, so a failed request never leaves the
 * site without navigation.
 */
const HEADER_FALLBACK: ReadonlyArray<Pick<NavLink, 'label' | 'path'>> = [
  { label: 'Courses', path: '/courses' },
  { label: 'Certificates', path: '/certificates' },
  { label: 'About', path: '/about' },
  { label: 'Our People', path: '/our-people' },
  { label: 'Contact', path: '/contact' },
];

const FOOTER_FALLBACK: ReadonlyArray<{ heading: string; links: ReadonlyArray<Pick<NavLink, 'label' | 'path'>> }> = [
  {
    heading: 'Learn',
    links: [
      { label: 'All courses', path: '/courses' },
      { label: 'Certifications', path: '/certificates' },
      { label: 'Consultancy services', path: '/consultancy' },
      { label: 'Organisations we serve', path: '/sectors' },
    ],
  },
  {
    heading: 'Business',
    links: [
      { label: 'For teams', path: '/services' },
      { label: 'Bespoke training', path: '#' },
      { label: 'Partner with us', path: '/partner' },
      { label: 'Global presence', path: '/presence' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', path: '/about' },
      { label: 'Our People', path: '/our-people' },
      { label: 'Centres', path: '/presence' },
      { label: 'Visitor map', path: '/visitor-map' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'FAQ', path: '/faq' },
      { label: 'Contact', path: '/contact' },
      { label: 'Help centre', path: '#' },
      { label: 'Verify a certificate', path: '#' },
    ],
  },
];

function toLink(partial: Pick<NavLink, 'label' | 'path'>, location: string, group: string | null, sortOrder: number): NavLink {
  return {
    id: `fallback-${location}-${sortOrder}`,
    label: partial.label,
    path: partial.path,
    location,
    group,
    sortOrder,
    isVisible: true,
    opensInNewTab: false,
  };
}

/** True for in-app router paths. Absolute URLs, "#", mailto: and tel: are plain hrefs. */
export function isRouterPath(path: string): boolean {
  return !!path && path.startsWith('/');
}

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly http = inject(HttpClient);

  /** One request per page load, shared by the header and the footer. */
  private readonly all$: Observable<NavLink[]> = this.http
    .get<NavLink[]>(`${environment.apiUrl}/nav-items`)
    .pipe(
      catchError(() => of<NavLink[]>([])),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

  header(): Observable<NavLink[]> {
    return this.all$.pipe(
      map((items) => {
        const header = items.filter((i) => i.location === 'header');
        return header.length
          ? header
          : HEADER_FALLBACK.map((l, i) => toLink(l, 'header', null, i + 1));
      }),
    );
  }

  /**
   * Footer links grouped into columns. Column order follows the first
   * appearance of each group in sort order, so reordering items in the admin
   * reorders the columns too. Items with no group land in a single untitled
   * column at the end.
   */
  footerColumns(): Observable<FooterColumn[]> {
    return this.all$.pipe(
      map((items) => {
        const footer = items.filter((i) => i.location === 'footer');
        if (!footer.length) {
          return FOOTER_FALLBACK.map((col, colIndex) => ({
            heading: col.heading,
            links: col.links.map((l, i) => toLink(l, 'footer', col.heading, colIndex * 10 + i + 1)),
          }));
        }

        const columns: FooterColumn[] = [];
        const byHeading = new Map<string, FooterColumn>();
        for (const link of footer) {
          const heading = (link.group ?? '').trim();
          let column = byHeading.get(heading);
          if (!column) {
            column = { heading, links: [] };
            byHeading.set(heading, column);
            columns.push(column);
          }
          column.links.push(link);
        }
        return columns;
      }),
    );
  }
}
