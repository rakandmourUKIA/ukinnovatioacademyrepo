/**
 * Page templates — preset arrangements of blocks with context-aware default
 * content. Used by the "New page" picker. Each template returns a fresh
 * AnyBlock[] (new IDs every time) so the editor never accidentally reuses
 * the same block ID twice.
 */

import {
  AnyBlock,
  BlockKind,
  CardsContent,
  CtaStripContent,
  FaqContent,
  HeroContent,
  PillarsContent,
  RichTextContent,
  StatsContent,
  TwoColumnContent,
  newBlockId,
} from './block-types';

export interface PageTemplate {
  /** Stable identifier saved on the page so we know where it came from. */
  key: string;
  label: string;
  description: string;
  icon: string;
  /** Block kinds, in order — used by the picker UI to draw a tiny preview. */
  preview: BlockKind[];
  /** Fresh block list with new IDs every call. */
  blocks: () => AnyBlock[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Block factory helpers — typed so the content shape matches the kind.
// ─────────────────────────────────────────────────────────────────────────────

function hero(content: HeroContent): AnyBlock {
  return { id: newBlockId(), type: 'hero', content };
}
function richText(content: RichTextContent): AnyBlock {
  return { id: newBlockId(), type: 'richText', content };
}
function twoColumn(content: TwoColumnContent): AnyBlock {
  return { id: newBlockId(), type: 'twoColumn', content };
}
function stats(content: StatsContent): AnyBlock {
  return { id: newBlockId(), type: 'stats', content };
}
function cards(content: CardsContent): AnyBlock {
  return { id: newBlockId(), type: 'cards', content };
}
function pillars(content: PillarsContent): AnyBlock {
  return { id: newBlockId(), type: 'pillars', content };
}
function faq(content: FaqContent): AnyBlock {
  return { id: newBlockId(), type: 'faq', content };
}
function ctaStrip(content: CtaStripContent): AnyBlock {
  return { id: newBlockId(), type: 'ctaStrip', content };
}

// ─────────────────────────────────────────────────────────────────────────────
// Templates
// ─────────────────────────────────────────────────────────────────────────────

export const PAGE_TEMPLATES: PageTemplate[] = [
  {
    key: 'blank',
    label: 'Blank page',
    description: 'Start with an empty canvas and add blocks one at a time.',
    icon: 'description',
    preview: [],
    blocks: () => [],
  },

  {
    key: 'content',
    label: 'Content page',
    description: 'Hero + rich-text body + CTA. Good for company announcements, info pages, policies, articles.',
    icon: 'article',
    preview: ['hero', 'richText', 'ctaStrip'],
    blocks: () => [
      hero({
        eyebrow: 'OVERVIEW',
        titleLine1: 'A clear headline',
        titleLine2: 'for this page.',
        lead: '<p>A short, scannable paragraph that explains what the reader will find here.</p>',
        primaryCtaLabel: 'Get in touch',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: '',
        secondaryCtaHref: '',
        imageUrl: null,
      }),
      richText({
        html: '<p>Write the main body of the page here. Use the toolbar for headings, bold, italic, bullet lists and links.</p>',
        maxWidth: 'default',
      }),
      ctaStrip({
        eyebrow: 'NEXT STEP',
        titleLine1: 'Ready to',
        titleLine2: 'get started?',
        body: '<p>Talk to our team and we will come back to you within one working day.</p>',
        primaryCtaLabel: 'Contact us',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: 'View courses',
        secondaryCtaHref: '/courses',
      }),
    ],
  },

  {
    key: 'about',
    label: 'About template',
    description: 'Hero + story + stats + values pillars + CTA. The standard pattern for an organisation profile.',
    icon: 'info',
    preview: ['hero', 'richText', 'stats', 'pillars', 'ctaStrip'],
    blocks: () => [
      hero({
        eyebrow: 'ABOUT US',
        titleLine1: 'Who we',
        titleLine2: 'are.',
        lead: '<p>A one-paragraph executive summary of the organisation, its mission and the scope of what it offers.</p>',
        primaryCtaLabel: 'Talk to us',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: '',
        secondaryCtaHref: '',
        imageUrl: null,
      }),
      richText({
        html: '<h2>Our story</h2><p>Founding, evolution and current scope of the organisation. Two or three paragraphs is usually enough.</p><p>Add a second paragraph here to cover partnerships, accreditations or international reach.</p>',
        maxWidth: 'default',
      }),
      stats({
        items: [
          { num: '2011', label: 'Established' },
          { num: '50+', label: 'Partner organisations' },
          { num: 'UK', label: 'Headquartered' },
          { num: 'Global', label: 'Delivery reach' },
        ],
      }),
      pillars({
        eyebrow: 'OUR VALUES',
        titleLine1: 'What we',
        titleLine2: 'stand for.',
        items: [
          { title: 'Excellence', bullets: 'Quality in every engagement\nMeasurable outcomes\nWorld-class delivery standards' },
          { title: 'Integrity', bullets: 'Transparent practice\nEthical decision-making\nLong-term trust' },
          { title: 'Innovation', bullets: 'Forward-looking approach\nApplied research\nContinuous improvement' },
          { title: 'Partnership', bullets: 'Collaborative engagements\nLong-term relationships\nShared success' },
        ],
      }),
      ctaStrip({
        eyebrow: 'WORK WITH US',
        titleLine1: 'Ready to',
        titleLine2: 'partner?',
        body: '<p>Talk to us about programmes, advisory mandates and institutional partnerships.</p>',
        primaryCtaLabel: 'Contact our team',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: 'Explore programmes',
        secondaryCtaHref: '/courses',
      }),
    ],
  },

  {
    key: 'service',
    label: 'Service / programme',
    description: 'Hero + description + service pillars + Q&A + CTA. For describing what an offering includes.',
    icon: 'category',
    preview: ['hero', 'richText', 'pillars', 'faq', 'ctaStrip'],
    blocks: () => [
      hero({
        eyebrow: 'PROGRAMME',
        titleLine1: 'Programme',
        titleLine2: 'name here.',
        lead: '<p>A short sentence about who this programme is for and what they will walk away with.</p>',
        primaryCtaLabel: 'Enquire about this programme',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: 'All programmes',
        secondaryCtaHref: '/courses',
        imageUrl: null,
      }),
      richText({
        html: '<h2>About this programme</h2><p>Describe the programme in two or three paragraphs — who it is for, what it covers, and the outcomes participants can expect.</p>',
        maxWidth: 'default',
      }),
      pillars({
        eyebrow: 'WHAT IS INCLUDED',
        titleLine1: 'What you',
        titleLine2: 'will learn.',
        items: [
          { title: 'Module one', bullets: 'Key topic A\nKey topic B\nKey topic C' },
          { title: 'Module two', bullets: 'Key topic A\nKey topic B\nKey topic C' },
          { title: 'Module three', bullets: 'Key topic A\nKey topic B\nKey topic C' },
          { title: 'Module four', bullets: 'Key topic A\nKey topic B\nKey topic C' },
        ],
      }),
      faq({
        eyebrow: 'FAQ',
        title: 'Common questions',
        items: [
          { question: 'Who is this programme for?', answer: 'Describe the typical participant profile.' },
          { question: 'How long does it take?', answer: 'Duration and format details.' },
          { question: 'Is there a certificate?', answer: 'Certification details.' },
          { question: 'How much does it cost?', answer: 'Pricing or "on enquiry" details.' },
        ],
      }),
      ctaStrip({
        eyebrow: 'NEXT STEP',
        titleLine1: 'Get the',
        titleLine2: 'full brochure.',
        body: '<p>Tell us a little about your team and we will send across a tailored programme outline.</p>',
        primaryCtaLabel: 'Enquire now',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: '',
        secondaryCtaHref: '',
      }),
    ],
  },

  {
    key: 'landing',
    label: 'Landing page',
    description: 'Hero + stats + benefit cards + two-column proof + CTA. A conversion-focused page.',
    icon: 'rocket_launch',
    preview: ['hero', 'stats', 'cards', 'twoColumn', 'ctaStrip'],
    blocks: () => [
      hero({
        eyebrow: 'NEW',
        titleLine1: 'A compelling',
        titleLine2: 'value proposition.',
        lead: '<p>One sentence that summarises the offer and the audience.</p>',
        primaryCtaLabel: 'Get started',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: 'Learn more',
        secondaryCtaHref: '#benefits',
        imageUrl: null,
      }),
      stats({
        items: [
          { num: '10k+', label: 'Learners' },
          { num: '95%', label: 'Completion rate' },
          { num: '4.9', label: 'Average rating' },
          { num: '24h', label: 'Response time' },
        ],
      }),
      cards({
        eyebrow: 'WHY US',
        title: 'What you get',
        subhead: 'Three reasons people choose this programme.',
        items: [
          { title: 'Outcome one', body: 'Short benefit-led explanation.' },
          { title: 'Outcome two', body: 'Short benefit-led explanation.' },
          { title: 'Outcome three', body: 'Short benefit-led explanation.' },
        ],
      }),
      twoColumn({
        leftHtml: '<h2>The challenge</h2><p>Describe the problem your audience faces.</p>',
        rightHtml: '<h2>How we help</h2><p>Describe how the offer solves it.</p>',
      }),
      ctaStrip({
        eyebrow: 'GET STARTED',
        titleLine1: 'Take the',
        titleLine2: 'next step.',
        body: '<p>Tell us a few details and we will get back to you within one working day.</p>',
        primaryCtaLabel: 'Contact us',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: 'View pricing',
        secondaryCtaHref: '/courses',
      }),
    ],
  },

  {
    key: 'faq',
    label: 'FAQ page',
    description: 'A small hero plus a long Q&A list and a closing CTA.',
    icon: 'help',
    preview: ['hero', 'faq', 'ctaStrip'],
    blocks: () => [
      hero({
        eyebrow: 'FAQ',
        titleLine1: 'Frequently',
        titleLine2: 'asked questions.',
        lead: '<p>Cannot find what you are looking for? Reach our team any time at <a href="mailto:Info@ukinnovationacademy.co.uk">Info@ukinnovationacademy.co.uk</a>.</p>',
        primaryCtaLabel: '',
        primaryCtaHref: '',
        secondaryCtaLabel: '',
        secondaryCtaHref: '',
        imageUrl: null,
      }),
      faq({
        eyebrow: '',
        title: '',
        items: [
          { question: 'Question one?', answer: 'Answer goes here.' },
          { question: 'Question two?', answer: 'Answer goes here.' },
          { question: 'Question three?', answer: 'Answer goes here.' },
          { question: 'Question four?', answer: 'Answer goes here.' },
          { question: 'Question five?', answer: 'Answer goes here.' },
        ],
      }),
      ctaStrip({
        eyebrow: 'STILL HAVE QUESTIONS?',
        titleLine1: 'Talk to',
        titleLine2: 'our team.',
        body: '<p>We reply to enquiries within one working day.</p>',
        primaryCtaLabel: 'Contact us',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: '',
        secondaryCtaHref: '',
      }),
    ],
  },

  {
    key: 'partner',
    label: 'Partner page',
    description: 'Hero + intro + two-column rationale + partner-type cards + CTA. For partnership invitations.',
    icon: 'handshake',
    preview: ['hero', 'richText', 'twoColumn', 'cards', 'ctaStrip'],
    blocks: () => [
      hero({
        eyebrow: 'PARTNER WITH US',
        titleLine1: 'Build a',
        titleLine2: 'strategic partnership.',
        lead: '<p>A short sentence about who we partner with and the kinds of outcomes we deliver together.</p>',
        primaryCtaLabel: 'Start a conversation',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: '',
        secondaryCtaHref: '',
        imageUrl: null,
      }),
      richText({
        html: '<p>An opening paragraph that sets out the partnership opportunity and what makes a good fit.</p>',
        maxWidth: 'default',
      }),
      twoColumn({
        leftHtml: '<h2>Why partner</h2><p>Three or four sentences on the benefits a partner can expect from working with us.</p>',
        rightHtml: '<h2>How we work</h2><p>Three or four sentences on the engagement model, cadence and what success looks like.</p>',
      }),
      cards({
        eyebrow: 'PARTNER TYPES',
        title: 'Who we work with',
        subhead: '',
        items: [
          { title: 'Universities & colleges', body: 'Academic institutions for joint programme design.' },
          { title: 'Corporates & enterprises', body: 'Industry partners for executive education and bespoke training.' },
          { title: 'Governments & ministries', body: 'Public-sector engagements at programme and policy level.' },
        ],
      }),
      ctaStrip({
        eyebrow: 'GET IN TOUCH',
        titleLine1: 'Ready to',
        titleLine2: 'collaborate?',
        body: '<p>Tell us about your organisation and the outcome you are pursuing.</p>',
        primaryCtaLabel: 'Talk to us',
        primaryCtaHref: '/contact',
        secondaryCtaLabel: 'About UKIA',
        secondaryCtaHref: '/about',
      }),
    ],
  },
];

export function getTemplate(key: string): PageTemplate | undefined {
  return PAGE_TEMPLATES.find((t) => t.key === key);
}
