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

        await dbContext.SaveChangesAsync(cancellationToken);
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
            """,
            cancellationToken);
    }
}
