// UK Innovation Academy — content data

const COURSES = [
  {
    id: 1,
    title: "Applied Generative AI for Business Leaders",
    desc: "Five-day intensive on deploying LLMs, prompt engineering, and AI governance frameworks across your organisation.",
    category: "AI & Data",
    level: "Advanced",
    duration: "5 days",
    price: "£2,495",
    tone: "navy",
    glyph: "AI",
    tag: "BESTSELLER",
  },
  {
    id: 2,
    title: "PRINCE2® 7 Practitioner Certification",
    desc: "Master the latest PRINCE2 framework with our accredited training programme. Includes exam voucher and case-study workshops.",
    category: "Project Mgmt",
    level: "Practitioner",
    duration: "3 days",
    price: "£1,295",
    tone: "blue",
    glyph: "P7",
    tag: "ACCREDITED",
  },
  {
    id: 3,
    title: "IOSH Managing Safely",
    desc: "The UK's most popular health and safety course for line managers. Practical, jargon-free, and certificated.",
    category: "H&S Compliance",
    level: "Foundation",
    duration: "4 days",
    price: "£695",
    tone: "amber",
    glyph: "HS",
    tag: "REGULATED",
  },
  {
    id: 4,
    title: "Python for Data Analysis & Visualisation",
    desc: "Hands-on bootcamp covering Pandas, NumPy and Plotly. Walk away able to build dashboards from messy real-world data.",
    category: "Tech & Code",
    level: "Intermediate",
    duration: "4 days",
    price: "£1,495",
    tone: "teal",
    glyph: "PY",
    tag: "HANDS-ON",
  },
  {
    id: 5,
    title: "Advanced Financial Modelling in Excel",
    desc: "Build three-statement models, DCFs and scenario analyses. Designed for finance professionals who already know the basics.",
    category: "Finance",
    level: "Advanced",
    duration: "3 days",
    price: "£1,195",
    tone: "ink",
    glyph: "£",
    tag: "CPD",
  },
  {
    id: 6,
    title: "Modern Leadership for Hybrid Teams",
    desc: "A blended programme on coaching, feedback, and leading distributed teams. Cohort-based with peer roundtables.",
    category: "Leadership",
    level: "Mid–Senior",
    duration: "6 weeks",
    price: "£1,895",
    tone: "cream",
    glyph: "LD",
    tag: "COHORT",
  },
];

const CATEGORIES = [
  { code: "AI", name: "AI & Data Science", desc: "GenAI, machine learning, analytics and data engineering.", count: "42 courses" },
  { code: "PM", name: "Project & Programme", desc: "PRINCE2, Agile, PMP and portfolio leadership pathways.", count: "28 courses" },
  { code: "HS", name: "Health & Safety", desc: "IOSH, NEBOSH and accredited compliance certifications.", count: "31 courses" },
  { code: "FN", name: "Finance & Accounting", desc: "Modelling, FP&A, IFRS and treasury fundamentals.", count: "19 courses" },
  { code: "MK", name: "Marketing & Sales", desc: "Digital marketing, brand strategy and B2B sales mastery.", count: "24 courses" },
  { code: "LD", name: "Leadership & People", desc: "Management, coaching and people-development programmes.", count: "33 courses" },
  { code: "TC", name: "Tech & Engineering", desc: "Cloud, DevOps, cybersecurity and full-stack development.", count: "47 courses" },
  { code: "TR", name: "Trades & Vocational", desc: "City & Guilds, NVQ and BTEC vocational qualifications.", count: "18 courses" },
];

const MODULES = [
  { ix: "01", name: "Foundations of Large Language Models", len: "2h 40m" },
  { ix: "02", name: "Prompt engineering patterns and anti-patterns", len: "3h 10m" },
  { ix: "03", name: "Building with the OpenAI & Anthropic APIs", len: "4h 25m" },
  { ix: "04", name: "Retrieval-augmented generation in production", len: "3h 50m" },
  { ix: "05", name: "AI governance, risk & the EU AI Act", len: "2h 15m" },
  { ix: "06", name: "Capstone — Deploy a workflow agent", len: "5h 00m" },
];

const POSTS = [
  {
    cat: "Industry",
    date: "12 Apr 2026",
    title: "What the new UK AI Skills Framework means for L&D leaders",
    desc: "A breakdown of the government's competency standards and how training providers should respond.",
  },
  {
    cat: "Career",
    date: "04 Apr 2026",
    title: "From PRINCE2 to portfolio: structuring a 5-year PM career",
    desc: "Mapping certifications, experience and lateral moves to senior project leadership.",
  },
  {
    cat: "Research",
    date: "28 Mar 2026",
    title: "We surveyed 1,200 UK employers on training ROI. Here's what we found.",
    desc: "Cohort-based learning outperforms self-paced video by 3.4× on competency retention.",
  },
];

const FAQS = [
  {
    q: "Are your certificates recognised by employers in the UK?",
    a: "All UK Innovation Academy certificates are issued under our own awarding body and are widely recognised by UK employers. Many programmes also lead to externally-accredited qualifications such as PRINCE2®, IOSH and CPD-certified credentials, which we issue alongside our own certificate of achievement.",
  },
  {
    q: "How are courses delivered — online, in-person, or blended?",
    a: "We deliver courses in three formats: live virtual classroom (instructor-led, real-time), in-person at our London, Manchester, Edinburgh and Birmingham centres, and self-paced on-demand. Many programmes are blended, combining cohort sessions with self-study modules.",
  },
  {
    q: "Do you offer corporate training packages?",
    a: "Yes. Our corporate team builds bespoke learning paths for organisations of 10 to 10,000+ learners. We support volume licensing, in-house delivery, custom content, LMS integration, and dedicated success management. Contact our B2B team for a tailored quote.",
  },
  {
    q: "What happens if I fail an exam?",
    a: "All accredited courses include a free first re-sit within 90 days. For non-accredited courses, you receive lifetime access to course materials and unlimited attempts at the final assessment.",
  },
  {
    q: "Are courses eligible for apprenticeship levy funding?",
    a: "Selected programmes can be funded through the UK Apprenticeship Levy when delivered as part of a Level 3, 5 or 7 apprenticeship standard. Speak to our funding team to check eligibility.",
  },
  {
    q: "How long do I have to complete a self-paced course?",
    a: "You retain access to self-paced courses for 12 months from enrolment. Most learners complete within 6 to 8 weeks of part-time study.",
  },
];

window.UIA_DATA = { COURSES, CATEGORIES, MODULES, POSTS, FAQS };
