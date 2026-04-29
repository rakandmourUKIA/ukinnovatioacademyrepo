export type FieldType = 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'json';

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  hint?: string;
  width?: 'half' | 'full';
}

export interface EntityConfig {
  key: string;
  label: string;
  icon: string;
  columns: { name: string; label: string }[];
  fields: FieldConfig[];
}

const TONE_OPTIONS = ['blue', 'navy', 'amber', 'teal', 'ink', 'cream'];

export const ENTITIES: Record<string, EntityConfig> = {
  courses: {
    key: 'courses',
    label: 'Courses',
    icon: 'school',
    columns: [
      { name: 'order', label: 'Order' },
      { name: 'title', label: 'Title' },
      { name: 'category', label: 'Category' },
      { name: 'level', label: 'Level' },
      { name: 'duration', label: 'Duration' },
      { name: 'price', label: 'Price' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, width: 'full' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, width: 'full' },
      { name: 'category', label: 'Category', type: 'text', required: true, width: 'half' },
      { name: 'level', label: 'Level', type: 'text', required: true, width: 'half' },
      { name: 'duration', label: 'Duration', type: 'text', required: true, width: 'half' },
      { name: 'price', label: 'Price', type: 'text', required: true, width: 'half' },
      { name: 'tone', label: 'Tone', type: 'select', options: TONE_OPTIONS, width: 'half' },
      { name: 'glyph', label: 'Glyph (2 chars)', type: 'text', width: 'half' },
      { name: 'tag', label: 'Tag (e.g. BESTSELLER)', type: 'text', width: 'half' },
      { name: 'order', label: 'Sort order', type: 'number', width: 'half' },
      { name: 'featured', label: 'Featured on homepage', type: 'boolean', width: 'full' },
    ],
  },
  categories: {
    key: 'categories',
    label: 'Categories',
    icon: 'category',
    columns: [
      { name: 'order', label: 'Order' },
      { name: 'code', label: 'Code' },
      { name: 'name', label: 'Name' },
      { name: 'count', label: 'Count' },
    ],
    fields: [
      { name: 'code', label: 'Code (2 letters)', type: 'text', required: true, width: 'half' },
      { name: 'name', label: 'Name', type: 'text', required: true, width: 'half' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, width: 'full' },
      { name: 'count', label: 'Count label (e.g. 42 courses)', type: 'text', required: true, width: 'half' },
      { name: 'order', label: 'Sort order', type: 'number', width: 'half' },
    ],
  },
  modules: {
    key: 'modules',
    label: 'Modules',
    icon: 'list_alt',
    columns: [
      { name: 'order', label: 'Order' },
      { name: 'ix', label: '#' },
      { name: 'name', label: 'Name' },
      { name: 'len', label: 'Length' },
    ],
    fields: [
      { name: 'ix', label: 'Index (e.g. 01)', type: 'text', required: true, width: 'half' },
      { name: 'len', label: 'Length (e.g. 2h 40m)', type: 'text', required: true, width: 'half' },
      { name: 'name', label: 'Name', type: 'text', required: true, width: 'full' },
      { name: 'order', label: 'Sort order', type: 'number', width: 'half' },
    ],
  },
  posts: {
    key: 'posts',
    label: 'Resources',
    icon: 'article',
    columns: [
      { name: 'order', label: 'Order' },
      { name: 'category', label: 'Category' },
      { name: 'date', label: 'Date' },
      { name: 'title', label: 'Title' },
    ],
    fields: [
      { name: 'category', label: 'Category', type: 'text', required: true, width: 'half' },
      { name: 'date', label: 'Date (display)', type: 'text', required: true, width: 'half' },
      { name: 'title', label: 'Title', type: 'text', required: true, width: 'full' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, width: 'full' },
      { name: 'order', label: 'Sort order', type: 'number', width: 'half' },
    ],
  },
  faqs: {
    key: 'faqs',
    label: 'FAQs',
    icon: 'help',
    columns: [
      { name: 'order', label: 'Order' },
      { name: 'q', label: 'Question' },
    ],
    fields: [
      { name: 'q', label: 'Question', type: 'text', required: true, width: 'full' },
      { name: 'a', label: 'Answer', type: 'textarea', required: true, width: 'full' },
      { name: 'order', label: 'Sort order', type: 'number', width: 'half' },
    ],
  },
  plans: {
    key: 'plans',
    label: 'Pricing plans',
    icon: 'sell',
    columns: [
      { name: 'order', label: 'Order' },
      { name: 'name', label: 'Name' },
      { name: 'priceLabel', label: 'Price' },
      { name: 'featured', label: 'Featured' },
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, width: 'half' },
      { name: 'priceLabel', label: 'Price label (e.g. £695)', type: 'text', required: true, width: 'half' },
      { name: 'priceUnit', label: 'Price unit (e.g. / month)', type: 'text', width: 'half' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, width: 'full' },
      { name: 'features', label: 'Features (JSON array of strings)', type: 'json', required: true, width: 'full', hint: 'Example: ["Feature one", "Feature two"]' },
      { name: 'ctaLabel', label: 'CTA label', type: 'text', width: 'half' },
      { name: 'ctaHref', label: 'CTA URL', type: 'text', width: 'half' },
      { name: 'featured', label: 'Featured plan (highlighted)', type: 'boolean', width: 'half' },
      { name: 'order', label: 'Sort order', type: 'number', width: 'half' },
    ],
  },
};

export const CONTENT_KEYS: { key: string; label: string; icon: string }[] = [
  { key: 'brand', label: 'Brand', icon: 'workspaces' },
  { key: 'nav', label: 'Navigation', icon: 'menu' },
  { key: 'hero', label: 'Hero section', icon: 'rocket_launch' },
  { key: 'trust', label: 'Trust bar', icon: 'verified' },
  { key: 'sections', label: 'Section headings', icon: 'view_headline' },
  { key: 'about', label: 'About', icon: 'info' },
  { key: 'contact', label: 'Contact', icon: 'mail' },
  { key: 'business', label: 'For business', icon: 'business' },
  { key: 'cta', label: 'CTA strip', icon: 'campaign' },
  { key: 'certShowcase', label: 'Certificate showcase', icon: 'workspace_premium' },
  { key: 'footer', label: 'Footer', icon: 'south' },
];
