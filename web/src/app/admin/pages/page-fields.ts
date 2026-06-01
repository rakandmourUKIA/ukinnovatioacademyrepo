// Config that drives the admin page-content editor.
// Each page has a list of editable fields; defaults are the hard-coded fallback
// values used by the public component when the API has no content saved yet.

export type FieldType = 'text' | 'textarea' | 'url';

export interface PageField {
  key: string;       // dot-path, e.g. "hero.eyebrow"
  label: string;
  type: FieldType;
  section?: string;  // groups fields in the form (e.g. "Hero", "Stats", "Courses")
  rows?: number;     // textarea row count
  hint?: string;
}

export interface PageDef {
  key: string;
  label: string;
  icon: string;      // Material icon
  description: string;
  fields: PageField[];
  defaults: Record<string, string>;
}

export const PAGE_DEFS: PageDef[] = [
  {
    key: 'home',
    label: 'Home',
    icon: 'home',
    description: 'Hero, stat panel, and Featured Courses section heading.',
    fields: [
      { section: 'Hero', key: 'hero.eyebrow', label: 'Eyebrow line', type: 'text' },
      { section: 'Hero', key: 'hero.titleLine1', label: 'Title — line 1', type: 'text' },
      { section: 'Hero', key: 'hero.titleLine2', label: 'Title — line 2 (gold accent)', type: 'text' },
      { section: 'Hero', key: 'hero.lead', label: 'Lead paragraph', type: 'textarea', rows: 4 },
      { section: 'Hero', key: 'hero.primaryCtaLabel', label: 'Primary CTA label', type: 'text' },
      { section: 'Hero', key: 'hero.primaryCtaHref', label: 'Primary CTA link', type: 'url' },
      { section: 'Hero', key: 'hero.secondaryCtaLabel', label: 'Secondary CTA label', type: 'text' },
      { section: 'Hero', key: 'hero.secondaryCtaHref', label: 'Secondary CTA link', type: 'url' },
      { section: 'Hero', key: 'hero.trustLine', label: 'Trust line (under the CTAs)', type: 'text' },

      { section: 'Right panel', key: 'panel.name', label: 'Panel brand name', type: 'text' },
      { section: 'Right panel', key: 'panel.tagline', label: 'Panel tagline', type: 'text' },
      { section: 'Right panel', key: 'panel.badge', label: 'Partner badge text', type: 'text' },
      { section: 'Right panel', key: 'panel.row1Key', label: 'Row 1 — label', type: 'text' },
      { section: 'Right panel', key: 'panel.row1Value', label: 'Row 1 — value', type: 'text' },
      { section: 'Right panel', key: 'panel.row2Key', label: 'Row 2 — label', type: 'text' },
      { section: 'Right panel', key: 'panel.row2Value', label: 'Row 2 — value', type: 'text' },
      { section: 'Right panel', key: 'panel.row3Key', label: 'Row 3 — label', type: 'text' },
      { section: 'Right panel', key: 'panel.row3Value', label: 'Row 3 — value', type: 'text' },

      { section: 'Stat strip', key: 'stat1.num', label: 'Stat 1 — number', type: 'text' },
      { section: 'Stat strip', key: 'stat1.lbl', label: 'Stat 1 — label', type: 'text' },
      { section: 'Stat strip', key: 'stat2.num', label: 'Stat 2 — number', type: 'text' },
      { section: 'Stat strip', key: 'stat2.lbl', label: 'Stat 2 — label', type: 'text' },
      { section: 'Stat strip', key: 'stat3.num', label: 'Stat 3 — number', type: 'text' },
      { section: 'Stat strip', key: 'stat3.lbl', label: 'Stat 3 — label', type: 'text' },
      { section: 'Stat strip', key: 'stat4.num', label: 'Stat 4 — number', type: 'text' },
      { section: 'Stat strip', key: 'stat4.lbl', label: 'Stat 4 — label', type: 'text' },

      { section: 'Featured courses section', key: 'courses.eyebrow', label: 'Eyebrow', type: 'text' },
      { section: 'Featured courses section', key: 'courses.titleLine1', label: 'Title — line 1', type: 'text' },
      { section: 'Featured courses section', key: 'courses.titleLine2', label: 'Title — line 2 (gold italic)', type: 'text' },
      { section: 'Featured courses section', key: 'courses.subhead', label: 'Sub-heading', type: 'textarea', rows: 2 },
      { section: 'Featured courses section', key: 'courses.viewAllLabel', label: 'View-all link label', type: 'text' },
    ],
    defaults: {
      'hero.eyebrow': 'Established 2011 · Oxford, United Kingdom',
      'hero.titleLine1': 'Excellence',
      'hero.titleLine2': 'Without Borders',
      'hero.lead': 'UK Innovation Academy delivers executive education, strategic advisory and innovation-led transformation for governments, universities and global enterprises.',
      'hero.primaryCtaLabel': 'Explore programmes',
      'hero.primaryCtaHref': '/courses',
      'hero.secondaryCtaLabel': 'Why partner with UKIA',
      'hero.secondaryCtaHref': '/partner',
      'hero.trustLine': 'Cisco Networking Academy · 5 core service pillars · Global delivery network',

      'panel.name': 'UK Innovation Academy',
      'panel.tagline': 'Learn · Innovate · Lead',
      'panel.badge': 'Official Cisco Networking Academy Partner',
      'panel.row1Key': 'Programmes',
      'panel.row1Value': 'AI · Data · Cybersecurity · Transformation',
      'panel.row2Key': 'Credentials',
      'panel.row2Value': 'Jointly awarded — Cisco + UKIA',
      'panel.row3Key': 'Reach',
      'panel.row3Value': 'UK · Middle East · International',

      'stat1.num': '2011',
      'stat1.lbl': 'Established',
      'stat2.num': '5',
      'stat2.lbl': 'Core service pillars',
      'stat3.num': 'Oxford',
      'stat3.lbl': 'United Kingdom HQ',
      'stat4.num': 'Cisco',
      'stat4.lbl': 'Networking Academy Partner',

      'courses.eyebrow': 'AI & Data Training Portfolio',
      'courses.titleLine1': 'Future-focused',
      'courses.titleLine2': 'programmes.',
      'courses.subhead': 'Practical, applied capabilities in artificial intelligence, analytics and data-driven decision-making — delivered in partnership with Cisco Networking Academy.',
      'courses.viewAllLabel': 'View the full programme catalogue →',
    },
  },
];

export function getPageDef(key: string): PageDef | undefined {
  return PAGE_DEFS.find((p) => p.key === key);
}
