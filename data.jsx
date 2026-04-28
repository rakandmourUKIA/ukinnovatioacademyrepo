// UK Innovation Academy — fetches dynamic content from the API.
// Populates window.UIA_DATA and resolves window.UIA_DATA_READY when done.

(function () {
  const fallbackContent = {
    brand: { name: "UK Innovation Academy", tagline: "Learn · Innovate · Lead", footerBlurb: "" },
    nav: { links: [], signInLabel: "Sign in", ctaLabel: "Browse courses", ctaHref: "#" },
    sections: { categories: {}, courses: {}, detail: {}, pricing: {}, blog: {}, faq: {} },
    footer: { columns: [], copyright: "", legal: [] },
    hero: { headline: "", subhead: "", primaryCta: {}, secondaryCta: {}, stats: [] },
    trust: { label: "", orgs: [] },
    about: { headline: "", body: "", stats: [] },
    contact: { centres: [] },
    business: { bullets: [] },
    cta: {},
    certShowcase: { features: [], cta: {} },
  };

  // Set empty defaults synchronously so component code that references
  // window.UIA_DATA at parse time doesn't crash before fetch resolves.
  window.UIA_DATA = {
    COURSES: [],
    CATEGORIES: [],
    MODULES: [],
    POSTS: [],
    FAQS: [],
    PLANS: [],
    CONTENT: fallbackContent,
    READY: false,
  };

  async function fetchJSON(path) {
    try {
      const r = await fetch(path);
      if (!r.ok) throw new Error(`${path} -> ${r.status}`);
      return await r.json();
    } catch (e) {
      console.warn("API fetch failed:", path, e.message);
      return null;
    }
  }

  window.UIA_DATA_READY = (async function () {
    const [courses, categories, modules, posts, faqs, plans, content] = await Promise.all([
      fetchJSON("/api/courses"),
      fetchJSON("/api/categories"),
      fetchJSON("/api/modules"),
      fetchJSON("/api/posts"),
      fetchJSON("/api/faqs"),
      fetchJSON("/api/plans"),
      fetchJSON("/api/content"),
    ]);

    window.UIA_DATA = {
      COURSES: Array.isArray(courses) ? courses : [],
      CATEGORIES: Array.isArray(categories) ? categories : [],
      MODULES: Array.isArray(modules) ? modules : [],
      POSTS: Array.isArray(posts) ? posts : [],
      FAQS: Array.isArray(faqs) ? faqs : [],
      PLANS: Array.isArray(plans) ? plans : [],
      CONTENT: content && typeof content === "object" ? { ...fallbackContent, ...content } : fallbackContent,
      READY: true,
    };
    return window.UIA_DATA;
  })();
})();
