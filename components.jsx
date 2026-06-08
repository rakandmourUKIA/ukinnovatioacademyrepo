// UK Innovation Academy — components (dynamic, fetches data from window.UIA_DATA)

function getData() { return window.UIA_DATA || {}; }
function content() { return getData().CONTENT || {}; }
function section(key) { return (content().sections || {})[key] || {}; }
function brand() { return content().brand || {}; }

function htmlOf(s) { return { __html: s || "" }; }

function ThumbFill({ tone, glyph, tag }) {
  return (
    <div className="thumb-fill" data-tone={tone}>
      <div className="glyph">{glyph}</div>
      {tag ? <span className="tag">{tag}</span> : null}
    </div>
  );
}

function Nav() {
  const b = brand();
  const nav = content().nav || {};
  const links = nav.links || [];
  return (
    <nav className="nav">
      <div className="wrap nav-inner">
        <a className="brand" href="#">
          <img className="brand-mark-img" src="assets/uk-innovation-academy-logo.png" alt={`${b.name || ""} crest`} />
          <span className="brand-text">
            <span className="brand-name">{b.name}</span>
            <span className="brand-tag">{b.tagline}</span>
          </span>
        </a>
        <div className="nav-links">
          {links.map((l, i) => <a key={i} href={l.href}>{l.label}</a>)}
        </div>
        <div className="nav-cta">
          <a className="btn btn-ghost btn-sm" href="#">{nav.signInLabel || "Sign in"}</a>
          <a className="btn btn-primary btn-sm" href={nav.ctaHref || "#"}>{nav.ctaLabel || "Browse courses"}</a>
        </div>
      </div>
    </nav>
  );
}

function Hero({ variant }) {
  const h = content().hero || {};
  const stats = h.stats || [];
  const primaryCta = h.primaryCta || {};
  const secondaryCta = h.secondaryCta || {};
  return (
    <section className="hero" data-variant={variant}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          {h.eyebrow ? <span className="eyebrow">{h.eyebrow}</span> : null}
          <h1 dangerouslySetInnerHTML={htmlOf(h.headline)} />
          <p>{h.subhead}</p>
          <div className="hero-actions">
            {primaryCta.label ? <a className="btn btn-primary" href={primaryCta.href || "#"}>{primaryCta.label}</a> : null}
            {secondaryCta.label ? <a className="btn btn-ghost" href={secondaryCta.href || "#"}>{secondaryCta.label}</a> : null}
          </div>
        </div>

        {variant !== "editorial" ? (
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-card hero-card-1">
              <div className="row">
                <div className="ico">PY</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Python for Data Analysis</div>
                  <div style={{ color: "var(--ink-3)", fontSize: 11 }}>Module 4 of 6 · In progress</div>
                </div>
              </div>
              <div className="progress"><i></i></div>
              <div className="meta">
                <span>4h 12m remaining</span>
                <span>68%</span>
              </div>
            </div>
            <div className="hero-card hero-card-2">
              <div className="seal">CERT</div>
              <div>
                <div className="label">Certificate awarded</div>
                <div className="sub">PRINCE2® 7 Practitioner · 26 Apr 2026</div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {stats.length ? (
        <div className="wrap" style={{ marginTop: variant === "editorial" ? 0 : 64 }}>
          <div className="hero-stats">
            {stats.map((s, i) => (
              <div key={i}>
                <div className="num">{s.num}</div>
                <div className="lbl">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function TrustBar() {
  const t = content().trust || {};
  const orgs = t.orgs || [];
  if (!orgs.length) return null;
  return (
    <div className="wrap trust">
      <div className="trust-bar">
        <span className="lbl">{t.label || "Trusted by"}</span>
        <div className="logos">
          {orgs.map((o) => <span key={o} className="logo">{o}</span>)}
        </div>
      </div>
    </div>
  );
}

function Categories() {
  const cats = getData().CATEGORIES || [];
  const s = section("categories");
  return (
    <section id="categories">
      <div className="wrap">
        <div className="section-head">
          <div>
            {s.eyebrow ? <span className="eyebrow">{s.eyebrow}</span> : null}
            <h2 style={{ marginTop: 14 }}>{s.headline}</h2>
          </div>
          <p>{s.subhead}</p>
        </div>
        <div className="cats">
          {cats.map((c) => (
            <a key={c.id || c.code} className="cat" href="#">
              <div className="cat-icon">{c.code}</div>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <div className="count"><span>{c.count}</span></div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function CourseCard({ course, style }) {
  return (
    <a className="card" data-style={style} href="#">
      <div className="thumb">
        <ThumbFill tone={course.tone} glyph={course.glyph} tag={course.tag} />
      </div>
      {style === "editorial" ? <div className="num">{String(course.id).padStart(2, "0")}</div> : null}
      <div className="body">
        <div className="meta-row">
          <span className="pill">{course.category}</span>
          <span>· {course.level}</span>
        </div>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="footer">
          <span className="price">{course.price}</span>
          <span className="duration">{course.duration}</span>
        </div>
      </div>
    </a>
  );
}

function Courses({ cardStyle }) {
  const courses = getData().COURSES || [];
  const s = section("courses");
  return (
    <section id="courses">
      <div className="wrap">
        <div className="section-head">
          <div>
            {s.eyebrow ? <span className="eyebrow">{s.eyebrow}</span> : null}
            <h2 style={{ marginTop: 14 }}>{s.headline}</h2>
          </div>
          <p>{s.subhead}</p>
        </div>
        <div className="courses" data-style={cardStyle}>
          {courses.map((c) => <CourseCard key={c.id} course={c} style={cardStyle} />)}
        </div>
        {s.viewAllLabel ? (
          <div style={{ marginTop: 32, display: "flex", justifyContent: "center" }}>
            <a className="btn btn-ghost" href={s.viewAllHref || "#"}>{s.viewAllLabel}</a>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function CertShowcase() {
  const c = content().certShowcase || {};
  const features = c.features || [];
  const cta = c.cta || {};
  return (
    <section id="certificates">
      <div className="wrap">
        <div className="cert-showcase">
          <div>
            {c.eyebrow ? <span className="eyebrow">{c.eyebrow}</span> : null}
            <h2>{c.headline}</h2>
            <p>{c.body}</p>
            <div className="cert-features">
              {features.map((f, i) => <div key={i} className="cert-feature">{f}</div>)}
            </div>
            {cta.label ? <a className="btn btn-primary" href={cta.href || "#"}>{cta.label}</a> : null}
          </div>
          <div className="cert-mock">
            <div className="cert-mock-head">
              <span>{(brand().name) || "Academy"}</span>
              <span>ID · UIA-2026-04-7421</span>
            </div>
            <img className="cert-mock-crest" src="assets/uk-innovation-academy-logo.png" alt="crest" />
            <div className="cert-mock-body">
              <div className="for">This certifies that</div>
              <div className="who">Eleanor M. Whitfield</div>
              <div className="for">has successfully completed</div>
              <div className="course">Applied Generative AI for Business Leaders</div>
            </div>
            <div className="cert-mock-foot">
              <div>
                <div>Issued 26 Apr 2026</div>
                <div>Awarding · UIA Board</div>
              </div>
              <div className="cert-seal">UIA<br/>SEAL</div>
              <div style={{ textAlign: "right" }}>
                <div>Distinction</div>
                <div>Verify · uia.co.uk/v</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CourseDetailPreview() {
  const modules = getData().MODULES || [];
  const s = section("detail");
  const stats = s.sideStats || [];
  return (
    <section id="detail">
      <div className="wrap">
        <div className="section-head">
          <div>
            {s.eyebrow ? <span className="eyebrow">{s.eyebrow}</span> : null}
            <h2 style={{ marginTop: 14 }}>{s.headline}</h2>
          </div>
          <p>{s.subhead}</p>
        </div>
        <div className="detail">
          <div className="detail-main">
            {s.featuredEyebrow ? <span className="eyebrow" style={{ color: "var(--primary)" }}>{s.featuredEyebrow}</span> : null}
            <h3 style={{ marginTop: 12 }}>{s.featuredTitle}</h3>
            <p>{s.featuredBody}</p>
            <div className="detail-modules">
              {modules.map((m) => (
                <div key={m.id || m.ix} className="detail-module">
                  <span className="ix">{m.ix}</span>
                  <span className="name">{m.name}</span>
                  <span className="len">{m.len}</span>
                </div>
              ))}
            </div>
          </div>
          <aside className="detail-side">
            <div className="price-big">{s.price}</div>
            <div className="price-sub">{s.priceSub}</div>
            {s.ctaPrimary ? <a className="btn btn-primary" href="#" style={{ width: "100%" }}>{s.ctaPrimary}</a> : null}
            {s.ctaSecondary ? <a className="btn btn-ghost" href="#" style={{ width: "100%", marginTop: 8 }}>{s.ctaSecondary}</a> : null}
            <div className="stat-list">
              {stats.map((r, i) => (
                <div key={i} className="row"><span>{r.label}</span><b>{r.value}</b></div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = getData().PLANS || [];
  const s = section("pricing");
  return (
    <section id="pricing">
      <div className="wrap">
        <div className="section-head">
          <div>
            {s.eyebrow ? <span className="eyebrow">{s.eyebrow}</span> : null}
            <h2 style={{ marginTop: 14 }}>{s.headline}</h2>
          </div>
          <p>{s.subhead}</p>
        </div>
        <div className="pricing">
          {plans.map((p) => {
            let features = [];
            try { features = typeof p.features === "string" ? JSON.parse(p.features) : (p.features || []); } catch { features = []; }
            const isFeatured = !!p.featured;
            const btnClass = isFeatured ? "btn btn-primary" : "btn btn-ghost";
            const btnStyle = isFeatured ? { background: "var(--accent)", color: "var(--ink)" } : null;
            return (
              <div key={p.id} className="plan" data-featured={isFeatured ? "true" : "false"}>
                <h3>{p.name}</h3>
                <div className="price-line">
                  <span className="num">{p.priceLabel}</span>
                  {p.priceUnit ? <span className="per">{p.priceUnit}</span> : null}
                </div>
                <p>{p.description}</p>
                <ul>
                  {features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
                {p.ctaLabel ? <a className={btnClass} href={p.ctaHref || "#"} style={btnStyle}>{p.ctaLabel}</a> : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function About() {
  const a = content().about || {};
  const stats = a.stats || [];
  return (
    <section id="about">
      <div className="wrap about">
        <div>
          {a.eyebrow ? <span className="eyebrow">{a.eyebrow}</span> : null}
          <h2 style={{ fontSize: "clamp(28px, 3.4vw, 40px)", marginTop: 14, marginBottom: 16 }}>
            {a.headline}
          </h2>
          <p style={{ color: "var(--ink-2)" }}>{a.body}</p>
          {stats.length ? (
            <div className="about-stats">
              {stats.map((s, i) => (
                <div key={i} className="about-stat">
                  <div className="num">{s.num}</div>
                  <div className="lbl">{s.lbl}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div className="about-visual">[ team & classroom imagery ]</div>
      </div>
    </section>
  );
}

function Blog() {
  const posts = getData().POSTS || [];
  const s = section("blog");
  return (
    <section id="blog">
      <div className="wrap">
        <div className="section-head">
          <div>
            {s.eyebrow ? <span className="eyebrow">{s.eyebrow}</span> : null}
            <h2 style={{ marginTop: 14 }}>{s.headline}</h2>
          </div>
          <p>{s.subhead}</p>
        </div>
        <div className="blog">
          {posts.map((p) => (
            <article key={p.id} className="post">
              <div className="meta"><span>{p.category}</span><span>{p.date}</span></div>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <a className="read" href="#">{s.readLabel || "Read article →"}</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const faqs = getData().FAQS || [];
  const s = section("faq");
  return (
    <section id="faq">
      <div className="wrap">
        <div className="section-head">
          <div>
            {s.eyebrow ? <span className="eyebrow">{s.eyebrow}</span> : null}
            <h2 style={{ marginTop: 14 }}>{s.headline}</h2>
          </div>
          <p>{s.subhead}</p>
        </div>
        <div className="faq-list">
          {faqs.map((f, i) => (
            <details key={f.id || i} className="faq-item" open={i === 0}>
              <summary className="faq-q">{f.q}</summary>
              <div className="faq-a">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  const c = content().cta || {};
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState(null);

  async function submit(e) {
    e.preventDefault();
    if (!email) return;
    setStatus("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "homepage_cta" }),
      });
      setStatus(r.ok ? "sent" : "error");
      if (r.ok) setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="signup">
      <div className="wrap">
        <div className="cta-strip">
          <div>
            <h2>{c.headline}</h2>
            <p>{c.body}</p>
          </div>
          <form className="cta-form" onSubmit={submit}>
            <input
              type="email"
              placeholder={c.placeholder || "Your work email"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn" disabled={status === "sending"}>
              {status === "sent" ? "Thanks — we'll be in touch" : (status === "sending" ? "Sending…" : (c.button || "Sign up"))}
            </button>
            <span className="small">{status === "error" ? "Something went wrong. Try again." : (c.foot || "")}</span>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const b = brand();
  const f = content().footer || {};
  const cols = f.columns || [];
  const legal = f.legal || [];
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#">
              <img className="brand-mark-img" src="assets/uk-innovation-academy-logo.png" alt={`${b.name || ""} crest`} />
              <span className="brand-text">
                <span className="brand-name">{b.name}</span>
                <span className="brand-tag">{b.tagline}</span>
              </span>
            </a>
            <p>{b.footerBlurb}</p>
          </div>
          {cols.map((col, i) => (
            <div key={i} className="footer-col">
              <h5>{col.title}</h5>
              <ul>
                {(col.links || []).map((l, j) => (
                  <li key={j}><a href={l.href || "#"}>{l.label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bot">
          <span>{f.copyright}</span>
          <span style={{ display: "flex", gap: 16 }}>
            {legal.map((l, i) => <a key={i} href={l.href || "#"}>{l.label}</a>)}
          </span>
        </div>
      </div>
    </footer>
  );
}
