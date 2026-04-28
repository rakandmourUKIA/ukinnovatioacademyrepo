// UK Innovation Academy — components

const { COURSES, CATEGORIES, MODULES, POSTS, FAQS } = window.UIA_DATA;

function ThumbFill({ tone, glyph, tag }) {
  return (
    <div className="thumb-fill" data-tone={tone}>
      <div className="glyph">{glyph}</div>
      {tag ? <span className="tag">{tag}</span> : null}
    </div>
  );
}

function Nav() {
  return (
    <nav className="nav">
      <div className="wrap nav-inner">
        <a className="brand" href="#">
          <img className="brand-mark-img" src="assets/uia-mark.png" alt="UK Innovation Academy crest" />
          <span className="brand-text">
            <span className="brand-name">UK Innovation Academy</span>
            <span className="brand-tag">Learn · Innovate · Lead</span>
          </span>
        </a>
        <div className="nav-links">
          <a href="#courses">Courses</a>
          <a href="#categories">Categories</a>
          <a href="#certificates">Certificates</a>
          <a href="#about">About</a>
          <a href="#blog">Resources</a>
          <a href="#pricing">For business</a>
        </div>
        <div className="nav-cta">
          <a className="btn btn-ghost btn-sm" href="#">Sign in</a>
          <a className="btn btn-primary btn-sm" href="#">Browse courses</a>
        </div>
      </div>
    </nav>
  );
}

function Hero({ variant }) {
  return (
    <section className="hero" data-variant={variant}>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">UK-based · Established 2014</span>
          <h1>
            Training that gets your team <em>career-ready</em>, not just course-complete.
          </h1>
          <p>
            Accredited certifications across AI, project management, finance, leadership and the trades. Delivered live, online or in-person across the UK.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#courses">Browse 240+ courses</a>
            <a className="btn btn-ghost" href="#pricing">Train your team</a>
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

      <div className="wrap" style={{ marginTop: variant === "editorial" ? 0 : 64 }}>
        <div className="hero-stats">
          <div>
            <div className="num">82,400+</div>
            <div className="lbl">Learners trained</div>
          </div>
          <div>
            <div className="num">240</div>
            <div className="lbl">Courses on offer</div>
          </div>
          <div>
            <div className="num">96%</div>
            <div className="lbl">Pass rate, first attempt</div>
          </div>
          <div>
            <div className="num">4.8/5</div>
            <div className="lbl">Average learner rating</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustBar() {
  const orgs = ["Halewood Group", "Northcott NHS", "Pendragon Rail", "Brookline Capital", "Mersey Energy", "Civica Public"];
  return (
    <div className="wrap trust">
      <div className="trust-bar">
        <span className="lbl">Trusted by UK teams at</span>
        <div className="logos">
          {orgs.map((o) => <span key={o} className="logo">{o}</span>)}
        </div>
      </div>
    </div>
  );
}

function Categories() {
  return (
    <section id="categories">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="eyebrow">Course catalogue</span>
            <h2 style={{ marginTop: 14 }}>Eight disciplines, 240+ programmes, one awarding body.</h2>
          </div>
          <p>From accredited compliance to in-demand technical bootcamps — every course leads to a certificate you can put on your CV.</p>
        </div>
        <div className="cats">
          {CATEGORIES.map((c) => (
            <a key={c.code} className="cat" href="#">
              <div className="cat-icon">{c.code}</div>
              <h3>{c.name}</h3>
              <p>{c.desc}</p>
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
        <p>{course.desc}</p>
        <div className="footer">
          <span className="price">{course.price}</span>
          <span className="duration">{course.duration}</span>
        </div>
      </div>
    </a>
  );
}

function Courses({ cardStyle }) {
  return (
    <section id="courses">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="eyebrow">Featured · April 2026</span>
            <h2 style={{ marginTop: 14 }}>This month's most-enrolled programmes.</h2>
          </div>
          <p>Six trending courses across our most popular pathways. New cohorts opening monthly across all UK centres.</p>
        </div>
        <div className="courses" data-style={cardStyle}>
          {COURSES.map((c) => <CourseCard key={c.id} course={c} style={cardStyle} />)}
        </div>
        <div style={{ marginTop: 32, display: "flex", justifyContent: "center" }}>
          <a className="btn btn-ghost" href="#">View full catalogue · 240+ courses</a>
        </div>
      </div>
    </section>
  );
}

function CertShowcase() {
  return (
    <section id="certificates">
      <div className="wrap">
        <div className="cert-showcase">
          <div>
            <span className="eyebrow">Certificates</span>
            <h2>Credentials that actually land on hiring managers' desks.</h2>
            <p>
              Every UK Innovation Academy certificate is digitally signed, verifiable on the public registry, and shareable directly to LinkedIn — no PDF chasing.
            </p>
            <div className="cert-features">
              <div className="cert-feature">Issued under our own awarding body, recognised UK-wide</div>
              <div className="cert-feature">Blockchain-anchored verification with a public unique ID</div>
              <div className="cert-feature">One-click LinkedIn add and CV-ready PDF download</div>
              <div className="cert-feature">Externally-accredited credentials issued in parallel</div>
            </div>
            <a className="btn btn-primary" href="#">See sample certificates</a>
          </div>
          <div className="cert-mock">
            <div className="cert-mock-head">
              <span>UK Innovation Academy</span>
              <span>ID · UIA-2026-04-7421</span>
            </div>
            <img className="cert-mock-crest" src="assets/uia-mark.png" alt="UIA crest" />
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
  return (
    <section id="detail">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="eyebrow">Inside a course</span>
            <h2 style={{ marginTop: 14 }}>What every programme actually looks like.</h2>
          </div>
          <p>A peek at our flagship AI programme. Modules, mentor support, capstone — and a single all-inclusive price.</p>
        </div>
        <div className="detail">
          <div className="detail-main">
            <span className="eyebrow" style={{ color: "var(--primary)" }}>AI & Data · Advanced</span>
            <h3 style={{ marginTop: 12 }}>Applied Generative AI for Business Leaders</h3>
            <p>
              A five-day applied programme combining live workshops, mentor 1:1s, and a real capstone deployed against your organisation's data. Built for senior managers and directors moving from AI-curious to AI-shipping.
            </p>
            <div className="detail-modules">
              {MODULES.map((m) => (
                <div key={m.ix} className="detail-module">
                  <span className="ix">{m.ix}</span>
                  <span className="name">{m.name}</span>
                  <span className="len">{m.len}</span>
                </div>
              ))}
            </div>
          </div>
          <aside className="detail-side">
            <div className="price-big">£2,495</div>
            <div className="price-sub">All-inclusive · VAT, exam, materials</div>
            <a className="btn btn-primary" href="#" style={{ width: "100%" }}>Reserve a seat</a>
            <a className="btn btn-ghost" href="#" style={{ width: "100%", marginTop: 8 }}>Download brochure</a>
            <div className="stat-list">
              <div className="row"><span>Duration</span><b>5 days</b></div>
              <div className="row"><span>Format</span><b>Live virtual</b></div>
              <div className="row"><span>Cohort size</span><b>≤ 18 learners</b></div>
              <div className="row"><span>Next start</span><b>11 May 2026</b></div>
              <div className="row"><span>Certificate</span><b>UIA · CPD-Cert</b></div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="eyebrow">For individuals & teams</span>
            <h2 style={{ marginTop: 14 }}>Simple pricing. Pay per course or unlock everything.</h2>
          </div>
          <p>Volume discounts on team plans of 10+ seats. Apprenticeship-levy options available for eligible programmes.</p>
        </div>
        <div className="pricing">
          <div className="plan">
            <h3>Per course</h3>
            <div className="price-line"><span className="num">£695</span><span className="per">/ from</span></div>
            <p>Pay only for the courses you take. Includes assessment, certificate and 12 months access.</p>
            <ul>
              <li>One certificate per course</li>
              <li>Mentor email support</li>
              <li>Free first exam re-sit</li>
              <li>VAT receipts for self-funders</li>
            </ul>
            <a className="btn btn-ghost" href="#">Browse catalogue</a>
          </div>
          <div className="plan" data-featured="true">
            <h3>Academy unlimited</h3>
            <div className="price-line"><span className="num">£89</span><span className="per">/ month</span></div>
            <p>Unlimited self-paced courses, plus two live cohort enrolments per quarter. Cancel anytime.</p>
            <ul>
              <li>All 240+ courses included</li>
              <li>2 live cohorts per quarter</li>
              <li>Quarterly career mentor 1:1</li>
              <li>Unlimited certificates</li>
            </ul>
            <a className="btn btn-primary" href="#" style={{ background: "var(--accent)", color: "var(--ink)" }}>Start 14-day trial</a>
          </div>
          <div className="plan">
            <h3>For business</h3>
            <div className="price-line"><span className="num">Custom</span></div>
            <p>Bespoke learning paths for teams of 10 to 10,000+. Bring-your-own LMS or use ours.</p>
            <ul>
              <li>Volume licensing (10+ seats)</li>
              <li>Custom content & branding</li>
              <li>LMS / SCORM integration</li>
              <li>Dedicated success manager</li>
            </ul>
            <a className="btn btn-ghost" href="#">Talk to sales</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about">
      <div className="wrap about">
        <div>
          <span className="eyebrow">About us</span>
          <h2 style={{ fontSize: "clamp(28px, 3.4vw, 40px)", marginTop: 14, marginBottom: 16 }}>
            A British training firm built around outcomes, not video libraries.
          </h2>
          <p style={{ color: "var(--ink-2)" }}>
            Founded in Manchester in 2014, UK Innovation Academy was set up by a group of former L&D directors who were tired of watching colleagues finish online courses no closer to a promotion. Today we deliver accredited and bespoke training across four UK centres and online — to individuals, FTSE-listed firms and the public sector.
          </p>
          <div className="about-stats">
            <div className="about-stat">
              <div className="num">2014</div>
              <div className="lbl">Founded in Manchester</div>
            </div>
            <div className="about-stat">
              <div className="num">4</div>
              <div className="lbl">UK training centres</div>
            </div>
            <div className="about-stat">
              <div className="num">96%</div>
              <div className="lbl">First-attempt pass rate</div>
            </div>
            <div className="about-stat">
              <div className="num">820+</div>
              <div className="lbl">Corporate clients</div>
            </div>
          </div>
        </div>
        <div className="about-visual">[ team & classroom imagery ]</div>
      </div>
    </section>
  );
}

function Blog() {
  return (
    <section id="blog">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="eyebrow">Resources</span>
            <h2 style={{ marginTop: 14 }}>Field notes from the L&D frontline.</h2>
          </div>
          <p>Research, frameworks and case studies on how UK organisations are upskilling for what's next.</p>
        </div>
        <div className="blog">
          {POSTS.map((p, i) => (
            <article key={i} className="post">
              <div className="meta"><span>{p.cat}</span><span>{p.date}</span></div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
              <a className="read" href="#">Read article →</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section id="faq">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="eyebrow">FAQ</span>
            <h2 style={{ marginTop: 14 }}>Common questions, straightforward answers.</h2>
          </div>
          <p>Can't see your question? Our admissions team replies to enquiries within one working day.</p>
        </div>
        <div className="faq-list">
          {FAQS.map((f, i) => (
            <details key={i} className="faq-item" open={i === 0}>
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
  return (
    <section id="signup">
      <div className="wrap">
        <div className="cta-strip">
          <div>
            <h2>Ready to start? Join 82,400+ professionals trained at UIA.</h2>
            <p>Get a £50 first-course discount and a free 30-minute call with one of our learning advisors.</p>
          </div>
          <form className="cta-form" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Your work email" />
            <button type="submit" className="btn">Create my free account</button>
            <span className="small">No card required · GDPR compliant · UK-hosted</span>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#">
              <img className="brand-mark-img" src="assets/uia-mark.png" alt="UK Innovation Academy crest" />
              <span className="brand-text">
                <span className="brand-name">UK Innovation Academy</span>
                <span className="brand-tag">Learn · Innovate · Lead</span>
              </span>
            </a>
            <p>
              Accredited training and certification across the UK. Manchester · London · Edinburgh · Birmingham · Online.
            </p>
          </div>
          <div className="footer-col">
            <h5>Learn</h5>
            <ul>
              <li><a href="#">All courses</a></li>
              <li><a href="#">Certifications</a></li>
              <li><a href="#">Free resources</a></li>
              <li><a href="#">Apprenticeships</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Business</h5>
            <ul>
              <li><a href="#">For teams</a></li>
              <li><a href="#">Bespoke training</a></li>
              <li><a href="#">Levy funding</a></li>
              <li><a href="#">Case studies</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Company</h5>
            <ul>
              <li><a href="#">About</a></li>
              <li><a href="#">Centres</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Press</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Support</h5>
            <ul>
              <li><a href="#">Contact</a></li>
              <li><a href="#">Help centre</a></li>
              <li><a href="#">Verify a certificate</a></li>
              <li><a href="#">Accessibility</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bot">
          <span>© 2026 UK Innovation Academy Ltd · Co. No. 09214477 · ukinnovationacademy.co.uk</span>
          <div style={{ display: "flex", gap: 18 }}>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

Object.assign(window, {
  Nav, Hero, TrustBar, Categories, Courses, CertShowcase,
  CourseDetailPreview, Pricing, About, Blog, FAQ, CTA, Footer,
});
