/**
 * Block type registry — the shape of every block kind a ContentPage can hold.
 *
 * A block is { id, type, content } where:
 *   - id is a client-generated UUID used for *ngFor track-by and reorder keys
 *   - type is one of BLOCK_KINDS below
 *   - content is the type-specific shape (see the per-kind interfaces)
 *
 * Keep this file free of Angular imports so it can be used both by the
 * public renderer and the admin editor.
 */

export type BlockKind =
  | 'hero'
  | 'richText'
  | 'twoColumn'
  | 'stats'
  | 'cards'
  | 'pillars'
  | 'faq'
  | 'ctaStrip'
  // Data-driven blocks — fetch their own data from the API at render time.
  | 'featuredCourses'
  | 'ourPeople'
  | 'contactForm';

export interface Block<TKind extends BlockKind = BlockKind, TContent = unknown> {
  id: string;
  type: TKind;
  content: TContent;
}

export interface HeroContent {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  lead?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageUrl?: string | null;
}

export interface RichTextContent {
  html?: string;
  maxWidth?: 'narrow' | 'default' | 'wide';
}

export interface TwoColumnContent {
  leftHtml?: string;
  rightHtml?: string;
}

export interface StatsContent {
  items: Array<{ num?: string; label?: string }>;
}

export interface CardsContent {
  eyebrow?: string;
  title?: string;
  subhead?: string;
  items: Array<{
    imageUrl?: string | null;
    title?: string;
    body?: string;
    ctaLabel?: string;
    ctaHref?: string;
  }>;
}

export interface PillarsContent {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  items: Array<{ title?: string; bullets?: string }>; // bullets: one per line
}

export interface FaqContent {
  eyebrow?: string;
  title?: string;
  items: Array<{ question?: string; answer?: string }>;
}

export interface CtaStripContent {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  body?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

/** Renders the featured-course card grid. Fetches courses live from /api/courses. */
export interface FeaturedCoursesContent {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  subhead?: string;
  /** If true, only courses with isFeatured=true are shown. */
  featuredOnly?: boolean;
  /** Cap the number of cards (after the featured filter). */
  limit?: number;
  viewAllLabel?: string;
  viewAllHref?: string;
}

/** Renders the team-card grid from /api/people. */
export interface OurPeopleContent {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  lead?: string;
  /** Cap how many team members to show; 0/empty = all. */
  limit?: number;
}

/** Embeds the contact form (POSTs to /api/contact) plus a side-panel of details. */
export interface ContactFormContent {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  lead?: string;
  sideTitle?: string;
  sideTitleAccent?: string;
  sideLead?: string;
  sideLocation?: string;
  sideEmail?: string;
  sidePhone?: string;
  sideWebsite?: string;
  sideRecognition?: string;
}

/** Type-safe content lookup. */
export type BlockContent =
  | { type: 'hero'; content: HeroContent }
  | { type: 'richText'; content: RichTextContent }
  | { type: 'twoColumn'; content: TwoColumnContent }
  | { type: 'stats'; content: StatsContent }
  | { type: 'cards'; content: CardsContent }
  | { type: 'pillars'; content: PillarsContent }
  | { type: 'faq'; content: FaqContent }
  | { type: 'ctaStrip'; content: CtaStripContent }
  | { type: 'featuredCourses'; content: FeaturedCoursesContent }
  | { type: 'ourPeople'; content: OurPeopleContent }
  | { type: 'contactForm'; content: ContactFormContent };

export type AnyBlock = Block<BlockKind, unknown> & BlockContent;

/** Palette entry — used by the admin "add block" picker. */
export interface BlockDefinition {
  kind: BlockKind;
  label: string;
  icon: string;       // Material symbol
  description: string;
  defaultContent: () => unknown;
}

export const BLOCK_DEFINITIONS: BlockDefinition[] = [
  {
    kind: 'hero',
    label: 'Hero',
    icon: 'view_carousel',
    description: 'Big top banner — eyebrow, two-line title, lead, CTAs and an optional image.',
    defaultContent: (): HeroContent => ({
      eyebrow: 'New section',
      titleLine1: 'A bold headline',
      titleLine2: 'for this page.',
      lead: 'A short, scannable lead paragraph that explains what the visitor will find here.',
      primaryCtaLabel: 'Get in touch',
      primaryCtaHref: '/contact',
      secondaryCtaLabel: '',
      secondaryCtaHref: '',
      imageUrl: null,
    }),
  },
  {
    kind: 'richText',
    label: 'Rich text',
    icon: 'subject',
    description: 'A free-form paragraph block. Use the toolbar for bold, italic, headings, lists, links etc.',
    defaultContent: (): RichTextContent => ({
      html: '<p>Write something here.</p>',
      maxWidth: 'default',
    }),
  },
  {
    kind: 'twoColumn',
    label: 'Two columns',
    icon: 'view_column',
    description: 'Two side-by-side rich-text columns. Each side is independently formatted.',
    defaultContent: (): TwoColumnContent => ({
      leftHtml: '<p>Left column copy.</p>',
      rightHtml: '<p>Right column copy.</p>',
    }),
  },
  {
    kind: 'stats',
    label: 'Stats strip',
    icon: 'leaderboard',
    description: 'A row of four stand-out numbers with short labels.',
    defaultContent: (): StatsContent => ({
      items: [
        { num: '2011', label: 'Established' },
        { num: '5', label: 'Core pillars' },
        { num: 'UK', label: 'Headquarters' },
        { num: 'Global', label: 'Reach' },
      ],
    }),
  },
  {
    kind: 'cards',
    label: 'Card grid',
    icon: 'dashboard',
    description: 'A responsive grid of cards with image, title, body and an optional link.',
    defaultContent: (): CardsContent => ({
      eyebrow: 'Highlights',
      title: 'What you get',
      subhead: '',
      items: [
        { title: 'Card one', body: 'A short description for this card.' },
        { title: 'Card two', body: 'A short description for this card.' },
        { title: 'Card three', body: 'A short description for this card.' },
      ],
    }),
  },
  {
    kind: 'pillars',
    label: 'Numbered pillars',
    icon: 'format_list_numbered',
    description: 'Numbered service pillars or value pillars, each with a title and bullet list.',
    defaultContent: (): PillarsContent => ({
      eyebrow: 'Our pillars',
      titleLine1: 'What we',
      titleLine2: 'deliver.',
      items: [
        { title: 'Pillar one', bullets: 'Point one\nPoint two\nPoint three' },
        { title: 'Pillar two', bullets: 'Point one\nPoint two\nPoint three' },
      ],
    }),
  },
  {
    kind: 'faq',
    label: 'FAQ accordion',
    icon: 'help',
    description: 'A collapsible Q&A list.',
    defaultContent: (): FaqContent => ({
      eyebrow: 'FAQ',
      title: 'Frequently asked',
      items: [
        { question: 'What is included?', answer: 'A short answer goes here.' },
        { question: 'How long does it take?', answer: 'A short answer goes here.' },
      ],
    }),
  },
  {
    kind: 'ctaStrip',
    label: 'CTA strip',
    icon: 'campaign',
    description: 'Dark call-to-action band with eyebrow, title, body and two buttons.',
    defaultContent: (): CtaStripContent => ({
      eyebrow: 'Engage with us',
      titleLine1: 'Ready to',
      titleLine2: 'get started?',
      body: 'Talk to our team about programmes and partnerships.',
      primaryCtaLabel: 'Contact us',
      primaryCtaHref: '/contact',
      secondaryCtaLabel: 'View courses',
      secondaryCtaHref: '/courses',
    }),
  },

  // ───────── Data-driven blocks ─────────
  {
    kind: 'featuredCourses',
    label: 'Featured courses',
    icon: 'school',
    description: 'Live grid of course cards — pulled from your Courses admin. Configure the section heading and how many to show.',
    defaultContent: (): FeaturedCoursesContent => ({
      eyebrow: 'COURSES',
      titleLine1: 'Future-focused',
      titleLine2: 'programmes.',
      subhead: 'Practical, applied capabilities — delivered by our network of senior practitioners.',
      featuredOnly: true,
      limit: 6,
      viewAllLabel: 'View the full programme catalogue →',
      viewAllHref: '/courses',
    }),
  },
  {
    kind: 'ourPeople',
    label: 'Our People',
    icon: 'groups',
    description: 'Live team-card grid — pulled from your People admin. Shows name, role, bio and photo.',
    defaultContent: (): OurPeopleContent => ({
      eyebrow: 'OUR PEOPLE',
      titleLine1: 'Our team',
      titleLine2: 'of senior practitioners.',
      lead: '<p>A multidisciplinary team drawn from executive leadership, strategy, technology, and academia — selected for depth and impact.</p>',
      limit: 0,
    }),
  },
  {
    kind: 'contactForm',
    label: 'Contact form',
    icon: 'mail',
    description: 'Contact form that submits to your inbox, plus a side panel with location, email and phone.',
    defaultContent: (): ContactFormContent => ({
      eyebrow: 'CONTACT',
      titleLine1: 'Plan training for',
      titleLine2: 'your team.',
      lead: "<p>Tell us about your role and what you'd like to achieve — we'll send back a tailored programme outline within one working day.</p>",
      sideTitle: 'Engage With',
      sideTitleAccent: 'UKIA',
      sideLead: 'We welcome conversations with institutional leaders, senior executives, and decision-makers ready to invest in transformational excellence.',
      sideLocation: 'Oxford, OX4 4GP, United Kingdom',
      sideEmail: 'Info@ukinnovationacademy.co.uk',
      sidePhone: '+44 7466 818 164',
      sideWebsite: 'ukinnovationacademy.co.uk',
      sideRecognition: 'Official Cisco Networking Academy Partner',
    }),
  },
];

export function getBlockDefinition(kind: BlockKind): BlockDefinition | undefined {
  return BLOCK_DEFINITIONS.find((d) => d.kind === kind);
}

/** RFC-4122 v4 UUID (simple, good enough for client-side block IDs). */
export function newBlockId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return (crypto as Crypto).randomUUID();
  }
  return 'b-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function parseBlocks(json: string | null | undefined): AnyBlock[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((b): b is AnyBlock => !!b && typeof b.type === 'string');
  } catch {
    return [];
  }
}

export function serializeBlocks(blocks: AnyBlock[]): string {
  return JSON.stringify(blocks);
}
