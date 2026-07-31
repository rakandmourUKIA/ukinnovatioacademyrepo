using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Rakan.Application.Abstractions;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence;

public sealed class DatabaseSeeder(
    ApplicationDbContext dbContext,
    IPasswordHasher passwordHasher,
    IConfiguration configuration,
    ILogger<DatabaseSeeder> logger)
{
    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        await dbContext.Database.MigrateAsync(cancellationToken);
        await EnsureRequiredTablesAsync(cancellationToken);

        if (!await dbContext.Categories.AnyAsync(cancellationToken))
        {
            dbContext.Categories.AddRange(
                new Category { Name = "AI & Data", Slug = "ai-and-data", Description = "GenAI, machine learning, analytics and data engineering.", SortOrder = 1 },
                new Category { Name = "Project Management", Slug = "project-management", Description = "PRINCE2, Agile, PMP and portfolio leadership pathways.", SortOrder = 2 },
                new Category { Name = "Health and Safety", Slug = "health-and-safety", Description = "IOSH, NEBOSH and accredited compliance certifications.", SortOrder = 3 },
                new Category { Name = "Finance", Slug = "finance", Description = "Modelling, FP&A, IFRS and treasury fundamentals.", SortOrder = 4 },
                new Category { Name = "Marketing and Sales", Slug = "marketing-and-sales", Description = "Digital marketing, brand strategy and B2B sales mastery.", SortOrder = 5 },
                new Category { Name = "Leadership", Slug = "leadership", Description = "Management, coaching and people-development programmes.", SortOrder = 6 },
                new Category { Name = "Tech and Code", Slug = "tech-and-code", Description = "Cloud, DevOps, cybersecurity and full-stack development.", SortOrder = 7 },
                new Category { Name = "Trades and Vocational", Slug = "trades-and-vocational", Description = "City & Guilds, NVQ and BTEC vocational qualifications.", SortOrder = 8 });
        }

        if (!await dbContext.TickerItems.AnyAsync(cancellationToken))
        {
            dbContext.TickerItems.AddRange(
                new TickerItem { Text = "Official Cisco Networking Academy Partner", SortOrder = 1 },
                new TickerItem { Text = "Established 2011 · Oxford, United Kingdom", SortOrder = 2 },
                new TickerItem { Text = "Executive education · Advisory · Transformation", SortOrder = 3 },
                new TickerItem { Text = "Excellence Without Borders", SortOrder = 4 },
                new TickerItem { Text = "Jointly recognised Cisco + UKIA certifications", SortOrder = 5 });
        }

        await SeedNavItemsAsync(cancellationToken);

        if (!await dbContext.Courses.AnyAsync(cancellationToken))
        {
            dbContext.Courses.AddRange(
                new Course
                {
                    Title = "Applied Generative AI for Business Leaders",
                    Slug = "applied-generative-ai-for-business-leaders",
                    Tagline = "Five-day intensive on LLMs, prompt engineering and AI governance for executive teams.",
                    Summary = "Five-day intensive on deploying LLMs, prompt engineering, and AI governance frameworks across your organisation.",
                    Category = "AI & Data",
                    Price = 2495,
                    DurationHours = 40,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "PRINCE2 7 Practitioner Certification",
                    Slug = "prince2-7-practitioner-certification",
                    Tagline = "Accredited PRINCE2 7 training with exam voucher and case-study workshops.",
                    Summary = "Master the latest PRINCE2 framework with our accredited training programme. Includes exam voucher and case-study workshops.",
                    Category = "Project Management",
                    Price = 1295,
                    DurationHours = 24,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "IOSH Managing Safely",
                    Slug = "iosh-managing-safely",
                    Tagline = "The UK's most popular health & safety course for line managers — practical and certificated.",
                    Summary = "The UK's most popular health and safety course for line managers. Practical, jargon-free, and certificated.",
                    Category = "Health and Safety",
                    Price = 695,
                    DurationHours = 32,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Python for Data Analysis and Visualisation",
                    Slug = "python-for-data-analysis-and-visualisation",
                    Tagline = "Hands-on bootcamp in Pandas, NumPy and Plotly — build dashboards from real-world data.",
                    Summary = "Hands-on bootcamp covering Pandas, NumPy and Plotly. Walk away able to build dashboards from messy real-world data.",
                    Category = "Tech and Code",
                    Price = 1495,
                    DurationHours = 32,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Advanced Financial Modelling in Excel",
                    Slug = "advanced-financial-modelling-in-excel",
                    Tagline = "Build three-statement models, DCFs and scenario analyses for finance professionals.",
                    Summary = "Build three-statement models, DCFs and scenario analyses. Designed for finance professionals who already know the basics.",
                    Category = "Finance",
                    Price = 1195,
                    DurationHours = 24,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Modern Leadership for Hybrid Teams",
                    Slug = "modern-leadership-for-hybrid-teams",
                    Tagline = "Coaching, feedback and leading distributed teams — cohort-based with peer roundtables.",
                    Summary = "A blended programme on coaching, feedback, and leading distributed teams. Cohort-based with peer roundtables.",
                    Category = "Leadership",
                    Price = 1895,
                    DurationHours = 24,
                    IsFeatured = true
                });
        }

        if (!await dbContext.Users.AnyAsync(cancellationToken))
        {
            var email = configuration["Seed:AdminEmail"] ?? "admin@rakan.local";
            var password = configuration["Seed:AdminPassword"] ?? "ChangeMe123!";

            dbContext.Users.Add(new User
            {
                Email = email,
                PasswordHash = passwordHasher.Hash(password),
                Role = "Admin"
            });

            logger.LogInformation("Seeded development admin user {Email}", email);
        }

        await SeedStandardContentPagesAsync(cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Seeds the header nav and footer link columns with exactly what used to be
    /// hard-coded in the Angular header/footer, so switching the site over to
    /// database-driven menus is a no-op visually. Runs once — if the admin has
    /// already created any nav item, this leaves the menus alone.
    /// </summary>
    private async Task SeedNavItemsAsync(CancellationToken cancellationToken)
    {
        if (await dbContext.NavItems.AnyAsync(cancellationToken)) return;

        var seeds = new (string Label, string Path, string Location, string? Group)[]
        {
            // Header — mirrors the former MENU_LINKS constant.
            ("Courses", "/courses", "header", null),
            ("Certificates", "/certificates", "header", null),
            ("About", "/about", "header", null),
            ("Our People", "/our-people", "header", null),
            ("Contact", "/contact", "header", null),

            // Footer columns — mirrors the former hard-coded markup.
            ("All courses", "/courses", "footer", "Learn"),
            ("Certifications", "/certificates", "footer", "Learn"),
            ("Consultancy services", "/consultancy", "footer", "Learn"),
            ("Organisations we serve", "/sectors", "footer", "Learn"),

            ("For teams", "/services", "footer", "Business"),
            ("Bespoke training", "#", "footer", "Business"),
            ("Partner with us", "/partner", "footer", "Business"),
            ("Global presence", "/presence", "footer", "Business"),

            ("About", "/about", "footer", "Company"),
            ("Our People", "/our-people", "footer", "Company"),
            ("Centres", "/presence", "footer", "Company"),
            ("Visitor map", "/visitor-map", "footer", "Company"),

            ("FAQ", "/faq", "footer", "Support"),
            ("Contact", "/contact", "footer", "Support"),
            ("Help centre", "#", "footer", "Support"),
            ("Verify a certificate", "#", "footer", "Support"),
        };

        var headerOrder = 0;
        var footerOrder = 0;

        foreach (var seed in seeds)
        {
            dbContext.NavItems.Add(new NavItem
            {
                Label = seed.Label,
                Path = seed.Path,
                Location = seed.Location,
                Group = seed.Group,
                SortOrder = seed.Location == "header" ? ++headerOrder : ++footerOrder,
                IsVisible = true,
                OpensInNewTab = false,
            });
        }

        logger.LogInformation("Seeded {Count} default navigation items.", seeds.Length);
    }

    /// <summary>
    /// Migrated pages: seed a ContentPage per standard slug if none exists yet.
    /// Idempotent — only inserts the slug if it's missing, so subsequent boots
    /// (and admin edits) are never overwritten.
    /// </summary>
    private async Task SeedStandardContentPagesAsync(CancellationToken cancellationToken)
    {
        foreach (var seed in GetStandardContentPageSeeds())
        {
            var exists = await dbContext.ContentPages.AnyAsync(p => p.Slug == seed.Slug, cancellationToken);
            if (exists) continue;

            dbContext.ContentPages.Add(new ContentPage
            {
                Slug = seed.Slug,
                Title = seed.Title,
                Status = "published",
                Template = seed.Template,
                SeoTitle = seed.SeoTitle,
                SeoDescription = seed.SeoDescription,
                BlocksJson = seed.BlocksJson,
            });
            logger.LogInformation("Seeded standard content page {Slug}", seed.Slug);
        }
    }

    private record StandardPageSeed(
        string Slug,
        string Title,
        string Template,
        string SeoTitle,
        string SeoDescription,
        string BlocksJson);

    private static IEnumerable<StandardPageSeed> GetStandardContentPageSeeds()
    {
        // Helper — wraps any block JSON in a fresh GUID so block IDs are unique.
        static string Id() => Guid.NewGuid().ToString();

        // ───────────────────────── /about ─────────────────────────
        yield return new StandardPageSeed(
            "about",
            "About",
            "about",
            "About — UK Innovation Academy",
            "UK Innovation Academy (UKIA) is a United Kingdom–based international organisation at the forefront of executive education, professional development, strategic advisory, and innovation-led transformation.",
            $$"""
            [
              {
                "id": "{{Id()}}",
                "type": "hero",
                "content": {
                  "eyebrow": "EXECUTIVE SUMMARY",
                  "titleLine1": "About",
                  "titleLine2": "UK Innovation Academy.",
                  "lead": "<p>UK Innovation Academy (UKIA) is a United Kingdom–based international organisation at the forefront of executive education, professional development, strategic advisory, and innovation-led transformation.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "Explore programmes",
                  "secondaryCtaHref": "/courses",
                  "imageUrl": null
                }
              },
              {
                "id": "{{Id()}}",
                "type": "richText",
                "content": {
                  "html": "<h2>Excellence without borders.</h2><p>Founded as the international expansion of PCT Group — established in Jordan in 2011 — UKIA brings together decades of cross-sector expertise with UK standards of excellence to deliver programmes and solutions that are globally relevant and locally impactful.</p><p>The Academy partners with governments, universities, multinational corporations, and professional communities across the United Kingdom, the Middle East, and international markets to deliver high-impact outcomes that strengthen capability, advance institutional performance, and accelerate sustainable growth.</p><p>UKIA is an official member of the Cisco Networking Academy programme, enabling access to internationally recognised digital learning pathways and jointly awarded certifications in AI, cybersecurity, data science, and digital transformation.</p><p>UKIA partners with English Path (EP), headquartered in London, United Kingdom, an international provider of English language learning operating across global markets. EP delivers high-quality programmes tailored to academic, professional, and industry-specific needs, alongside pathway programmes and corporate education services.</p>",
                  "maxWidth": "default"
                }
              },
              {
                "id": "{{Id()}}",
                "type": "pillars",
                "content": {
                  "eyebrow": "OUR FOUNDATIONS",
                  "titleLine1": "Mission,",
                  "titleLine2": "vision, values.",
                  "items": [
                    { "title": "Mission", "bullets": "Empower individuals and organisations through world-class training, strategic advisory, and innovation-driven solutions that deliver sustainable and measurable impact." },
                    { "title": "Vision", "bullets": "To be a globally recognised, UK-based leader in learning, advisory, and transformation — shaping the future of organisations and economies through excellence." },
                    { "title": "Core values", "bullets": "Excellence\nIntegrity\nInnovation\nPartnership\nImpact" }
                  ]
                }
              },
              {
                "id": "{{Id()}}",
                "type": "ctaStrip",
                "content": {
                  "eyebrow": "ENGAGE WITH UKIA",
                  "titleLine1": "Invest in",
                  "titleLine2": "transformational excellence.",
                  "body": "<p>We welcome conversations with institutional leaders, senior executives, and decision-makers ready to discuss bespoke partnerships and strategic advisory.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "Explore programmes",
                  "secondaryCtaHref": "/courses"
                }
              }
            ]
            """);

        // ───────────────────────── /services ─────────────────────────
        yield return new StandardPageSeed(
            "services",
            "Services",
            "service",
            "Core Service Pillars — UKIA",
            "Integrated service pillars spanning executive education, advisory, transformation, and international engagement.",
            $$"""
            [
              {
                "id": "{{Id()}}",
                "type": "hero",
                "content": {
                  "eyebrow": "CORE SERVICE PILLARS",
                  "titleLine1": "What we",
                  "titleLine2": "deliver.",
                  "lead": "<p>Integrated service pillars spanning executive education, advisory, transformation, and international engagement — designed around measurable institutional outcomes for teams and organisations.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "",
                  "secondaryCtaHref": "",
                  "imageUrl": null
                }
              },
              {
                "id": "{{Id()}}",
                "type": "pillars",
                "content": {
                  "eyebrow": "WHAT WE DELIVER",
                  "titleLine1": "Four",
                  "titleLine2": "service pillars.",
                  "items": [
                    { "title": "Executive Education & Professional Development", "bullets": "Senior leadership and executive development programmes\nTechnical and management capacity-building\nCisco Networking Academy certified pathways\nBespoke corporate training solutions\nWorkshops, seminars, and immersive learning labs" },
                    { "title": "Consultancy & Strategic Advisory", "bullets": "Corporate and public sector strategic advisory\nOrganisational strategy design and execution\nTransformation and performance improvement\nGovernance, compliance, and risk frameworks\nInstitutional development and accreditation support" },
                    { "title": "Innovation & Digital Transformation", "bullets": "Enterprise innovation strategy and design\nEnd-to-end digital transformation programmes\nBusiness process optimisation\nTechnology advisory and implementation support\nChange leadership and adoption frameworks" },
                    { "title": "Partnerships & International Engagement", "bullets": "Strategic institutional and corporate partnerships\nInternational collaboration and exchange programmes\nHigh-level conferences, forums, and summits\nInvestment facilitation and introductions\nTrade missions and governmental delegations" }
                  ]
                }
              },
              {
                "id": "{{Id()}}",
                "type": "ctaStrip",
                "content": {
                  "eyebrow": "ENGAGE WITH UKIA",
                  "titleLine1": "Build capability for",
                  "titleLine2": "your team.",
                  "body": "<p>Talk to our team about bespoke programmes, advisory mandates, and institutional engagement across all service areas.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "Why partner with UKIA",
                  "secondaryCtaHref": "/partner"
                }
              }
            ]
            """);

        // ───────────────────────── /partner ─────────────────────────
        yield return new StandardPageSeed(
            "partner",
            "Partner with UKIA",
            "partner",
            "Why Partner with UK Innovation Academy",
            "A long-term institutional partner supporting an organisation's trajectory of growth.",
            $$"""
            [
              {
                "id": "{{Id()}}",
                "type": "hero",
                "content": {
                  "eyebrow": "STRATEGIC PARTNERSHIP RATIONALE",
                  "titleLine1": "Why partner with",
                  "titleLine2": "UKIA.",
                  "lead": "<p>A long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "About UKIA",
                  "secondaryCtaHref": "/about",
                  "imageUrl": null
                }
              },
              {
                "id": "{{Id()}}",
                "type": "pillars",
                "content": {
                  "eyebrow": "SIX REASONS",
                  "titleLine1": "What you",
                  "titleLine2": "get with us.",
                  "items": [
                    { "title": "UK Excellence, Global Reach", "bullets": "Headquartered in Oxford with active delivery capability across the United Kingdom, the Middle East, and international partner markets." },
                    { "title": "Outcome-Driven Engagement", "bullets": "Every programme, advisory mandate, and consultancy engagement is designed around measurable institutional outcomes — not outputs." },
                    { "title": "Established Partnerships", "bullets": "Access to a trusted network of academic institutions, corporate partners, and governmental bodies built over more than a decade of practice." },
                    { "title": "Cisco-Recognised Certifications", "bullets": "Jointly awarded credentials from Cisco Networking Academy and UKIA provide professionals with globally portable, industry-recognised qualifications." },
                    { "title": "Future-Ready Methodology", "bullets": "A forward-looking, innovation-led approach integrating AI, digital transformation, and emerging best practice into every client engagement." },
                    { "title": "Long-Term Strategic Partnership", "bullets": "UKIA positions itself as a long-term institutional partner — supporting not just a programme, but an organisation's trajectory of growth." }
                  ]
                }
              },
              {
                "id": "{{Id()}}",
                "type": "ctaStrip",
                "content": {
                  "eyebrow": "ENGAGE WITH UKIA",
                  "titleLine1": "Build a",
                  "titleLine2": "strategic partnership.",
                  "body": "<p>We welcome conversations with institutional leaders, senior executives, and decision-makers ready to invest in transformational excellence.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "About UKIA",
                  "secondaryCtaHref": "/about"
                }
              }
            ]
            """);

        // ───────────────────────── /consultancy ─────────────────────────
        yield return new StandardPageSeed(
            "consultancy",
            "Consultancy Services",
            "service",
            "Consultancy Services — UKIA",
            "Strategic and operational advisory that strengthens governance, institutional performance, and sustainable growth.",
            $$"""
            [
              {
                "id": "{{Id()}}",
                "type": "hero",
                "content": {
                  "eyebrow": "CONSULTANCY SERVICES",
                  "titleLine1": "Driving",
                  "titleLine2": "organisational excellence.",
                  "lead": "<p>Strategic and operational advisory that strengthens governance, institutional performance, and sustainable growth — aligned with international benchmarks and accreditation standards.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "What we deliver",
                  "secondaryCtaHref": "/services",
                  "imageUrl": null
                }
              },
              {
                "id": "{{Id()}}",
                "type": "cards",
                "content": {
                  "eyebrow": "ADVISORY OFFERINGS",
                  "title": "Four consultancy services",
                  "subhead": "Tailored to institutional maturity and the outcomes you are pursuing.",
                  "items": [
                    { "title": "Management Consultancy", "body": "Strategic and operational advisory designed to improve governance, organisational effectiveness, efficiency, and sustainable institutional performance." },
                    { "title": "Excellence Consultancy", "body": "Supporting organisations in designing and implementing recognised excellence frameworks, institutional development strategies, and continuous performance improvement." },
                    { "title": "Quality Assurance & Assessment", "body": "Structured QA reviews, independent performance evaluations, and assessment frameworks aligned with international benchmarks, standards, and accreditation requirements." },
                    { "title": "Organisational Excellence Assessment", "body": "Comprehensive assessments that evaluate organisational maturity, operational effectiveness, leadership capability, strategic alignment, and institutional performance outcomes." }
                  ]
                }
              },
              {
                "id": "{{Id()}}",
                "type": "ctaStrip",
                "content": {
                  "eyebrow": "ENGAGE WITH UKIA",
                  "titleLine1": "Raise your",
                  "titleLine2": "institutional performance.",
                  "body": "<p>Talk to our advisory team about excellence frameworks, quality assurance, and organisational assessment.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "What we deliver",
                  "secondaryCtaHref": "/services"
                }
              }
            ]
            """);

        // ───────────────────────── /our-people ─────────────────────────
        yield return new StandardPageSeed(
            "our-people",
            "Our People",
            "about",
            "Our People — UK Innovation Academy",
            "A multidisciplinary team of senior practitioners drawn from executive leadership, strategy, technology, and academia.",
            $$"""
            [
              {
                "id": "{{Id()}}",
                "type": "hero",
                "content": {
                  "eyebrow": "OUR PEOPLE",
                  "titleLine1": "Our team",
                  "titleLine2": "premium professionals from every domain.",
                  "lead": "<p>A multidisciplinary team of senior practitioners drawn from executive leadership, strategy, technology, and academia — selected for depth, impact, and the breadth of sectors they have shaped.</p>",
                  "primaryCtaLabel": "",
                  "primaryCtaHref": "",
                  "secondaryCtaLabel": "",
                  "secondaryCtaHref": "",
                  "imageUrl": null
                }
              },
              {
                "id": "{{Id()}}",
                "type": "ourPeople",
                "content": {
                  "eyebrow": "THE COLLECTIVE",
                  "titleLine1": "Built around an idea:",
                  "titleLine2": "every engagement is led by people who have done the work.",
                  "lead": "<p>From government and multinational corporations to high-growth ventures and academic institutions, our team brings together decades of cross-sector experience.</p>",
                  "limit": 0
                }
              },
              {
                "id": "{{Id()}}",
                "type": "ctaStrip",
                "content": {
                  "eyebrow": "ENGAGE WITH UKIA",
                  "titleLine1": "Work with",
                  "titleLine2": "our team.",
                  "body": "<p>Talk to us about bespoke programmes, advisory mandates, and institutional partnerships across all service areas.</p>",
                  "primaryCtaLabel": "Contact our team",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "Why partner with UKIA",
                  "secondaryCtaHref": "/partner"
                }
              }
            ]
            """);

        // ───────────────────────── /contact ─────────────────────────
        yield return new StandardPageSeed(
            "contact",
            "Contact",
            "content",
            "Contact UK Innovation Academy",
            "Tell us about your role and what you would like to achieve — we will send back a tailored programme outline within one working day.",
            $$"""
            [
              {
                "id": "{{Id()}}",
                "type": "contactForm",
                "content": {
                  "eyebrow": "CONTACT & ENQUIRIES",
                  "titleLine1": "Plan training for",
                  "titleLine2": "your team.",
                  "lead": "<p>Tell us about your role and what you would like to achieve — we'll send back a tailored programme outline within one working day.</p>",
                  "sideTitle": "Engage With",
                  "sideTitleAccent": "UKIA",
                  "sideLead": "We welcome conversations with institutional leaders, senior executives, and decision-makers ready to invest in transformational excellence. Our team is available to discuss bespoke partnership arrangements, programme design, strategic advisory, and institutional engagement across all service areas.",
                  "sideLocation": "Oxford, OX4 4GP, United Kingdom",
                  "sideEmail": "Info@ukinnovationacademy.co.uk",
                  "sidePhone": "+44 7466 818 164",
                  "sideWebsite": "ukinnovationacademy.co.uk",
                  "sideRecognition": "Official Cisco Networking Academy Partner"
                }
              }
            ]
            """);

        // ───────────────────────── /faq ─────────────────────────
        yield return new StandardPageSeed(
            "faq",
            "Frequently Asked Questions",
            "faq",
            "FAQ — UK Innovation Academy",
            "Common questions about UKIA programmes, certifications, and partnerships — with straight answers.",
            $$"""
            [
              {
                "id": "{{Id()}}",
                "type": "hero",
                "content": {
                  "eyebrow": "FAQ",
                  "titleLine1": "Common questions,",
                  "titleLine2": "straight answers.",
                  "lead": "<p>Can't see your question? Our team replies to enquiries within one working day — reach us any time at <a href='mailto:Info@ukinnovationacademy.co.uk'>Info@ukinnovationacademy.co.uk</a>.</p>",
                  "primaryCtaLabel": "Contact us",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "",
                  "secondaryCtaHref": "",
                  "imageUrl": null
                }
              },
              {
                "id": "{{Id()}}",
                "type": "faq",
                "content": {
                  "eyebrow": "",
                  "title": "",
                  "items": [
                    { "question": "Are UKIA programmes accredited?", "answer": "Yes — UKIA is an official member of the Cisco Networking Academy programme. Participants receive jointly recognised certificates from Cisco Networking Academy and UK Innovation Academy." },
                    { "question": "Who are UKIA programmes for?", "answer": "Senior professionals, executives, emerging leaders, government ministries, universities, multinational corporations, and SMEs — anyone investing in institutional capability and transformation." },
                    { "question": "Do you offer bespoke / in-house programmes?", "answer": "Yes. Bespoke corporate training and tailored institutional engagements are a core pillar of our delivery. Contact our team with your team profile and outcomes you are pursuing." },
                    { "question": "Where does UKIA deliver?", "answer": "Across the United Kingdom, the Middle East, and international markets through strategic partnerships, institutional collaborations, and expert delivery networks." },
                    { "question": "How do I enquire about a specific programme?", "answer": "Use the enquire form on the course detail page, or contact us directly at Info@ukinnovationacademy.co.uk." }
                  ]
                }
              },
              {
                "id": "{{Id()}}",
                "type": "ctaStrip",
                "content": {
                  "eyebrow": "STILL HAVE QUESTIONS?",
                  "titleLine1": "Talk to",
                  "titleLine2": "our team.",
                  "body": "<p>We welcome conversations with institutional leaders, senior executives, and decision-makers across all service areas.</p>",
                  "primaryCtaLabel": "Contact us",
                  "primaryCtaHref": "/contact",
                  "secondaryCtaLabel": "Explore programmes",
                  "secondaryCtaHref": "/courses"
                }
              }
            ]
            """);
    }

    private async Task EnsureRequiredTablesAsync(CancellationToken cancellationToken)
    {
        await dbContext.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS courses (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Title" character varying(160) NOT NULL,
                "Slug" character varying(180) NOT NULL,
                "Summary" character varying(800) NOT NULL,
                "Category" character varying(120) NOT NULL,
                "Price" numeric(10,2) NOT NULL,
                "DurationHours" integer NOT NULL,
                "IsFeatured" boolean NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );

            CREATE UNIQUE INDEX IF NOT EXISTS "IX_courses_Slug" ON courses ("Slug");

            ALTER TABLE courses ADD COLUMN IF NOT EXISTS "ShowPrice" boolean NOT NULL DEFAULT true;
            ALTER TABLE courses ADD COLUMN IF NOT EXISTS "ImageUrl" text NULL;
            ALTER TABLE courses ADD COLUMN IF NOT EXISTS "Tagline" character varying(320) NOT NULL DEFAULT '';
            ALTER TABLE courses ALTER COLUMN "Summary" TYPE text;

            CREATE TABLE IF NOT EXISTS categories (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Name" character varying(120) NOT NULL,
                "Slug" character varying(140) NOT NULL,
                "Description" character varying(600) NOT NULL,
                "SortOrder" integer NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );

            CREATE UNIQUE INDEX IF NOT EXISTS "IX_categories_Slug" ON categories ("Slug");

            CREATE TABLE IF NOT EXISTS ticker_items (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Text" character varying(200) NOT NULL,
                "SortOrder" integer NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );

            CREATE TABLE IF NOT EXISTS page_contents (
                "Id" uuid NOT NULL PRIMARY KEY,
                "PageKey" character varying(80) NOT NULL,
                "ContentJson" text NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );

            CREATE UNIQUE INDEX IF NOT EXISTS "IX_page_contents_PageKey" ON page_contents ("PageKey");

            CREATE TABLE IF NOT EXISTS contact_submissions (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Name" character varying(140) NOT NULL,
                "Email" character varying(220) NOT NULL,
                "Company" character varying(180) NULL,
                "Message" character varying(4000) NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );

            CREATE TABLE IF NOT EXISTS users (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Email" character varying(220) NOT NULL,
                "PasswordHash" character varying(500) NOT NULL,
                "Role" character varying(80) NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );

            CREATE UNIQUE INDEX IF NOT EXISTS "IX_users_Email" ON users ("Email");

            CREATE TABLE IF NOT EXISTS course_enquiries (
                "Id" uuid NOT NULL PRIMARY KEY,
                "CourseId" uuid NOT NULL,
                "CourseTitle" character varying(220) NOT NULL,
                "CourseSlug" character varying(220) NOT NULL,
                "Name" character varying(140) NOT NULL,
                "Email" character varying(220) NOT NULL,
                "Phone" character varying(60) NOT NULL,
                "Message" character varying(4000) NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );
            CREATE INDEX IF NOT EXISTS "IX_course_enquiries_CourseId" ON course_enquiries ("CourseId");
            CREATE INDEX IF NOT EXISTS "IX_course_enquiries_CreatedAtUtc" ON course_enquiries ("CreatedAtUtc");

            CREATE TABLE IF NOT EXISTS people (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Name" character varying(160) NOT NULL,
                "Role" character varying(180) NOT NULL DEFAULT '',
                "Bio" character varying(2000) NOT NULL DEFAULT '',
                "ImageUrl" text NULL,
                "SortOrder" integer NOT NULL DEFAULT 0,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );

            CREATE TABLE IF NOT EXISTS content_pages (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Slug" character varying(220) NOT NULL,
                "Title" character varying(220) NOT NULL,
                "Status" character varying(20) NOT NULL DEFAULT 'draft',
                "Template" character varying(80) NULL,
                "SeoTitle" character varying(220) NULL,
                "SeoDescription" character varying(500) NULL,
                "BlocksJson" text NOT NULL DEFAULT '[]',
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );
            CREATE UNIQUE INDEX IF NOT EXISTS "IX_content_pages_Slug" ON content_pages ("Slug");

            CREATE TABLE IF NOT EXISTS customers (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Name" character varying(140) NOT NULL,
                "Email" character varying(220) NOT NULL,
                "DateOfBirth" date NOT NULL,
                "Mobile" character varying(60) NOT NULL,
                "PasswordHash" character varying(500) NOT NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );
            CREATE UNIQUE INDEX IF NOT EXISTS "IX_customers_Email" ON customers ("Email");

            CREATE TABLE IF NOT EXISTS enrollments (
                "Id" uuid NOT NULL PRIMARY KEY,
                "CustomerId" uuid NOT NULL,
                "CustomerName" character varying(140) NOT NULL,
                "CustomerEmail" character varying(220) NOT NULL,
                "CourseId" uuid NOT NULL,
                "CourseTitle" character varying(220) NOT NULL,
                "CourseSlug" character varying(220) NOT NULL,
                "Status" character varying(20) NOT NULL DEFAULT 'pending',
                "Message" character varying(2000) NULL,
                "CouponCode" character varying(120) NULL,
                "AdminNote" character varying(2000) NULL,
                "DecidedAtUtc" timestamp with time zone NULL,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );
            CREATE TABLE IF NOT EXISTS nav_items (
                "Id" uuid NOT NULL PRIMARY KEY,
                "Label" character varying(80) NOT NULL,
                "Path" character varying(300) NOT NULL,
                "Location" character varying(20) NOT NULL DEFAULT 'header',
                "Group" character varying(80) NULL,
                "SortOrder" integer NOT NULL DEFAULT 0,
                "IsVisible" boolean NOT NULL DEFAULT true,
                "OpensInNewTab" boolean NOT NULL DEFAULT false,
                "CreatedAtUtc" timestamp with time zone NOT NULL,
                "UpdatedAtUtc" timestamp with time zone NULL
            );
            CREATE INDEX IF NOT EXISTS "IX_nav_items_Location_SortOrder" ON nav_items ("Location", "SortOrder");

            CREATE INDEX IF NOT EXISTS "IX_enrollments_CustomerId" ON enrollments ("CustomerId");
            CREATE INDEX IF NOT EXISTS "IX_enrollments_CourseId" ON enrollments ("CourseId");
            CREATE UNIQUE INDEX IF NOT EXISTS "IX_enrollments_CustomerId_CourseId"
              ON enrollments ("CustomerId", "CourseId");
            """,
            cancellationToken);
    }
}
