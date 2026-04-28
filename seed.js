const bcrypt = require("bcryptjs");

const COURSES = [
  { title: "Applied Generative AI for Business Leaders", description: "Five-day intensive on deploying LLMs, prompt engineering, and AI governance frameworks across your organisation.", category: "AI & Data", level: "Advanced", duration: "5 days", price: "£2,495", tone: "navy", glyph: "AI", tag: "BESTSELLER", featured: true, order: 1 },
  { title: "PRINCE2® 7 Practitioner Certification", description: "Master the latest PRINCE2 framework with our accredited training programme. Includes exam voucher and case-study workshops.", category: "Project Mgmt", level: "Practitioner", duration: "3 days", price: "£1,295", tone: "blue", glyph: "P7", tag: "ACCREDITED", featured: true, order: 2 },
  { title: "IOSH Managing Safely", description: "The UK's most popular health and safety course for line managers. Practical, jargon-free, and certificated.", category: "H&S Compliance", level: "Foundation", duration: "4 days", price: "£695", tone: "amber", glyph: "HS", tag: "REGULATED", featured: true, order: 3 },
  { title: "Python for Data Analysis & Visualisation", description: "Hands-on bootcamp covering Pandas, NumPy and Plotly. Walk away able to build dashboards from messy real-world data.", category: "Tech & Code", level: "Intermediate", duration: "4 days", price: "£1,495", tone: "teal", glyph: "PY", tag: "HANDS-ON", featured: true, order: 4 },
  { title: "Advanced Financial Modelling in Excel", description: "Build three-statement models, DCFs and scenario analyses. Designed for finance professionals who already know the basics.", category: "Finance", level: "Advanced", duration: "3 days", price: "£1,195", tone: "ink", glyph: "£", tag: "CPD", featured: true, order: 5 },
  { title: "Modern Leadership for Hybrid Teams", description: "A blended programme on coaching, feedback, and leading distributed teams. Cohort-based with peer roundtables.", category: "Leadership", level: "Mid–Senior", duration: "6 weeks", price: "£1,895", tone: "cream", glyph: "LD", tag: "COHORT", featured: true, order: 6 },
];

const CATEGORIES = [
  { code: "AI", name: "AI & Data Science", description: "GenAI, machine learning, analytics and data engineering.", count: "42 courses", order: 1 },
  { code: "PM", name: "Project & Programme", description: "PRINCE2, Agile, PMP and portfolio leadership pathways.", count: "28 courses", order: 2 },
  { code: "HS", name: "Health & Safety", description: "IOSH, NEBOSH and accredited compliance certifications.", count: "31 courses", order: 3 },
  { code: "FN", name: "Finance & Accounting", description: "Modelling, FP&A, IFRS and treasury fundamentals.", count: "19 courses", order: 4 },
  { code: "MK", name: "Marketing & Sales", description: "Digital marketing, brand strategy and B2B sales mastery.", count: "24 courses", order: 5 },
  { code: "LD", name: "Leadership & People", description: "Management, coaching and people-development programmes.", count: "33 courses", order: 6 },
  { code: "TC", name: "Tech & Engineering", description: "Cloud, DevOps, cybersecurity and full-stack development.", count: "47 courses", order: 7 },
  { code: "TR", name: "Trades & Vocational", description: "City & Guilds, NVQ and BTEC vocational qualifications.", count: "18 courses", order: 8 },
];

const MODULES = [
  { ix: "01", name: "Foundations of Large Language Models", len: "2h 40m", order: 1 },
  { ix: "02", name: "Prompt engineering patterns and anti-patterns", len: "3h 10m", order: 2 },
  { ix: "03", name: "Building with the OpenAI & Anthropic APIs", len: "4h 25m", order: 3 },
  { ix: "04", name: "Retrieval-augmented generation in production", len: "3h 50m", order: 4 },
  { ix: "05", name: "AI governance, risk & the EU AI Act", len: "2h 15m", order: 5 },
  { ix: "06", name: "Capstone — Deploy a workflow agent", len: "5h 00m", order: 6 },
];

const POSTS = [
  { category: "Industry", date: "12 Apr 2026", title: "What the new UK AI Skills Framework means for L&D leaders", description: "A breakdown of the government's competency standards and how training providers should respond.", order: 1 },
  { category: "Career", date: "04 Apr 2026", title: "From PRINCE2 to portfolio: structuring a 5-year PM career", description: "Mapping certifications, experience and lateral moves to senior project leadership.", order: 2 },
  { category: "Research", date: "28 Mar 2026", title: "We surveyed 1,200 UK employers on training ROI. Here's what we found.", description: "Cohort-based learning outperforms self-paced video by 3.4× on competency retention.", order: 3 },
];

const FAQS = [
  { q: "Are your certificates recognised by employers in the UK?", a: "All UK Innovation Academy certificates are issued under our own awarding body and are widely recognised by UK employers. Many programmes also lead to externally-accredited qualifications such as PRINCE2®, IOSH and CPD-certified credentials, which we issue alongside our own certificate of achievement.", order: 1 },
  { q: "How are courses delivered — online, in-person, or blended?", a: "We deliver courses in three formats: live virtual classroom (instructor-led, real-time), in-person at our London, Manchester, Edinburgh and Birmingham centres, and self-paced on-demand. Many programmes are blended, combining cohort sessions with self-study modules.", order: 2 },
  { q: "Do you offer corporate training packages?", a: "Yes. Our corporate team builds bespoke learning paths for organisations of 10 to 10,000+ learners. We support volume licensing, in-house delivery, custom content, LMS integration, and dedicated success management. Contact our B2B team for a tailored quote.", order: 3 },
  { q: "What happens if I fail an exam?", a: "All accredited courses include a free first re-sit within 90 days. For non-accredited courses, you receive lifetime access to course materials and unlimited attempts at the final assessment.", order: 4 },
  { q: "Are courses eligible for apprenticeship levy funding?", a: "Selected programmes can be funded through the UK Apprenticeship Levy when delivered as part of a Level 3, 5 or 7 apprenticeship standard. Speak to our funding team to check eligibility.", order: 5 },
  { q: "How long do I have to complete a self-paced course?", a: "You retain access to self-paced courses for 12 months from enrolment. Most learners complete within 6 to 8 weeks of part-time study.", order: 6 },
];

const PLANS = [
  { name: "Per course", priceLabel: "£695", priceUnit: "/ from", description: "Pay only for the courses you take. Includes assessment, certificate and 12 months access.", features: JSON.stringify(["One certificate per course", "Mentor email support", "Free first exam re-sit", "VAT receipts for self-funders"]), featured: false, ctaLabel: "Browse catalogue", ctaHref: "#courses", order: 1 },
  { name: "Academy unlimited", priceLabel: "£89", priceUnit: "/ month", description: "Unlimited self-paced courses, plus two live cohort enrolments per quarter. Cancel anytime.", features: JSON.stringify(["All 240+ courses included", "2 live cohorts per quarter", "Quarterly career mentor 1:1", "Unlimited certificates"]), featured: true, ctaLabel: "Start 14-day trial", ctaHref: "#", order: 2 },
  { name: "For business", priceLabel: "Custom", priceUnit: null, description: "Bespoke learning paths for teams of 10 to 10,000+. Bring-your-own LMS or use ours.", features: JSON.stringify(["Volume licensing (10+ seats)", "Custom content & branding", "LMS / SCORM integration", "Dedicated success manager"]), featured: false, ctaLabel: "Talk to sales", ctaHref: "#contact", order: 3 },
];

const SITE_CONTENT = {
  brand: {
    name: "UK Innovation Academy",
    tagline: "Learn · Innovate · Lead",
    footerBlurb: "Accredited training and certification across the UK. Manchester · London · Edinburgh · Birmingham · Online.",
  },
  nav: {
    links: [
      { label: "Courses", href: "#courses" },
      { label: "Categories", href: "#categories" },
      { label: "Certificates", href: "#certificates" },
      { label: "About", href: "#about" },
      { label: "Resources", href: "#blog" },
      { label: "For business", href: "#pricing" },
    ],
    signInLabel: "Sign in",
    ctaLabel: "Browse courses",
    ctaHref: "#courses",
  },
  sections: {
    categories: { eyebrow: "Course catalogue", headline: "Eight disciplines, 240+ programmes, one awarding body.", subhead: "From accredited compliance to in-demand technical bootcamps — every course leads to a certificate you can put on your CV." },
    courses: { eyebrow: "Featured · April 2026", headline: "This month's most-enrolled programmes.", subhead: "Six trending courses across our most popular pathways. New cohorts opening monthly across all UK centres.", viewAllLabel: "View full catalogue · 240+ courses", viewAllHref: "#" },
    detail: { eyebrow: "Inside a course", headline: "What every programme actually looks like.", subhead: "A peek at our flagship AI programme. Modules, mentor support, capstone — and a single all-inclusive price.", featuredEyebrow: "AI & Data · Advanced", featuredTitle: "Applied Generative AI for Business Leaders", featuredBody: "A five-day applied programme combining live workshops, mentor 1:1s, and a real capstone deployed against your organisation's data. Built for senior managers and directors moving from AI-curious to AI-shipping.", price: "£2,495", priceSub: "All-inclusive · VAT, exam, materials", ctaPrimary: "Reserve a seat", ctaSecondary: "Download brochure", sideStats: [ { label: "Duration", value: "5 days" }, { label: "Format", value: "Live virtual" }, { label: "Cohort size", value: "≤ 18 learners" }, { label: "Next start", value: "11 May 2026" }, { label: "Certificate", value: "UIA · CPD-Cert" } ] },
    pricing: { eyebrow: "For individuals & teams", headline: "Simple pricing. Pay per course or unlock everything.", subhead: "Volume discounts on team plans of 10+ seats. Apprenticeship-levy options available for eligible programmes." },
    blog: { eyebrow: "Resources", headline: "Field notes from the L&D frontline.", subhead: "Research, frameworks and case studies on how UK organisations are upskilling for what's next.", readLabel: "Read article →" },
    faq: { eyebrow: "FAQ", headline: "Common questions, straightforward answers.", subhead: "Can't see your question? Our admissions team replies to enquiries within one working day." },
  },
  footer: {
    columns: [
      { title: "Learn", links: [ { label: "All courses", href: "#" }, { label: "Certifications", href: "#" }, { label: "Free resources", href: "#" }, { label: "Apprenticeships", href: "#" } ] },
      { title: "Business", links: [ { label: "For teams", href: "#" }, { label: "Bespoke training", href: "#" }, { label: "Levy funding", href: "#" }, { label: "Case studies", href: "#" } ] },
      { title: "Company", links: [ { label: "About", href: "#about" }, { label: "Centres", href: "#" }, { label: "Careers", href: "#" }, { label: "Press", href: "#" } ] },
      { title: "Support", links: [ { label: "Contact", href: "#contact" }, { label: "Help centre", href: "#" }, { label: "Terms", href: "#" }, { label: "Privacy", href: "#" } ] },
    ],
    copyright: "© 2026 UK Innovation Academy Ltd. Registered in England and Wales.",
    legal: [ { label: "Terms", href: "#" }, { label: "Privacy", href: "#" }, { label: "Cookies", href: "#" } ],
  },
  hero: {
    eyebrow: "UK-based · Established 2014",
    headline: "Training that gets your team <em>career-ready</em>, not just course-complete.",
    subhead: "Accredited certifications across AI, project management, finance, leadership and the trades. Delivered live, online or in-person across the UK.",
    primaryCta: { label: "Browse 240+ courses", href: "#courses" },
    secondaryCta: { label: "Train your team", href: "#pricing" },
    stats: [
      { num: "82,400+", lbl: "Learners trained" },
      { num: "240", lbl: "Courses on offer" },
      { num: "96%", lbl: "Pass rate, first attempt" },
      { num: "4.8/5", lbl: "Average learner rating" },
    ],
  },
  trust: {
    label: "Trusted by UK teams at",
    orgs: ["Halewood Group", "Northcott NHS", "Pendragon Rail", "Brookline Capital", "Mersey Energy", "Civica Public"],
  },
  about: {
    eyebrow: "About us",
    headline: "A British training firm built around outcomes, not video libraries.",
    body: "Founded in Manchester in 2014, UK Innovation Academy was set up by a group of former L&D directors who were tired of watching colleagues finish online courses no closer to a promotion. Today we deliver accredited and bespoke training across four UK centres and online — to individuals, FTSE-listed firms and the public sector.",
    stats: [
      { num: "2014", lbl: "Founded in Manchester" },
      { num: "4", lbl: "UK training centres" },
      { num: "96%", lbl: "First-attempt pass rate" },
      { num: "820+", lbl: "Corporate clients" },
    ],
  },
  contact: {
    eyebrow: "Contact",
    headline: "Talk to admissions or our B2B team.",
    email: "hello@uia.co.uk",
    phone: "+44 (0)20 1234 5678",
    centres: ["Manchester (HQ)", "London", "Edinburgh", "Birmingham"],
    hours: "Monday–Friday, 9am–6pm UK time",
  },
  business: {
    eyebrow: "For business",
    headline: "Train your whole team. One contract, every discipline.",
    body: "Volume licensing, bespoke learning paths, LMS integration and dedicated success management for organisations of 10 to 10,000+ learners.",
    bullets: [
      "Volume licensing from 10 seats",
      "Bring-your-own LMS or use ours (SCORM-compliant)",
      "Custom content and white-label branding",
      "Apprenticeship-levy eligible programmes",
    ],
  },
  cta: {
    headline: "Ready to start? Join 82,400+ professionals trained at UIA.",
    body: "Get a £50 first-course discount and a free 30-minute call with one of our learning advisors.",
    placeholder: "Your work email",
    button: "Create my free account",
    foot: "No card required · GDPR compliant · UK-hosted",
  },
  certShowcase: {
    eyebrow: "Certificates",
    headline: "Credentials that actually land on hiring managers' desks.",
    body: "Every UK Innovation Academy certificate is digitally signed, verifiable on the public registry, and shareable directly to LinkedIn — no PDF chasing.",
    features: [
      "Issued under our own awarding body, recognised UK-wide",
      "Blockchain-anchored verification with a public unique ID",
      "One-click LinkedIn add and CV-ready PDF download",
      "Externally-accredited credentials issued in parallel",
    ],
    cta: { label: "See sample certificates", href: "#" },
  },
};

async function seed(prisma) {
  const courseCount = await prisma.course.count();
  if (courseCount === 0) {
    await prisma.course.createMany({ data: COURSES });
    console.log(`Seeded ${COURSES.length} courses`);
  }

  const catCount = await prisma.category.count();
  if (catCount === 0) {
    await prisma.category.createMany({ data: CATEGORIES });
    console.log(`Seeded ${CATEGORIES.length} categories`);
  }

  const modCount = await prisma.module.count();
  if (modCount === 0) {
    await prisma.module.createMany({ data: MODULES });
    console.log(`Seeded ${MODULES.length} modules`);
  }

  const postCount = await prisma.post.count();
  if (postCount === 0) {
    await prisma.post.createMany({ data: POSTS });
    console.log(`Seeded ${POSTS.length} posts`);
  }

  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    await prisma.faq.createMany({ data: FAQS });
    console.log(`Seeded ${FAQS.length} faqs`);
  }

  const planCount = await prisma.plan.count();
  if (planCount === 0) {
    await prisma.plan.createMany({ data: PLANS });
    console.log(`Seeded ${PLANS.length} plans`);
  }

  for (const [key, data] of Object.entries(SITE_CONTENT)) {
    const exists = await prisma.siteContent.findUnique({ where: { key } });
    if (!exists) {
      await prisma.siteContent.create({ data: { key, data: JSON.stringify(data) } });
      console.log(`Seeded site content: ${key}`);
    }
  }

  const adminCount = await prisma.adminUser.count();
  if (adminCount === 0) {
    const email = process.env.ADMIN_EMAIL || "admin@uia.local";
    const password = process.env.ADMIN_PASSWORD || "changeme123";
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.adminUser.create({ data: { email, passwordHash } });
    console.log(`Seeded admin user: ${email}`);
  }
}

module.exports = { seed };
