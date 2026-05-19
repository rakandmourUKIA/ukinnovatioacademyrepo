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
                new Category { Name = "Artificial Intelligence", Slug = "artificial-intelligence", Description = "Modern AI, generative AI and responsible AI skills with Cisco Networking Academy.", SortOrder = 1 },
                new Category { Name = "Data Science", Slug = "data-science", Description = "Foundations of data science and applied Python for analysis.", SortOrder = 2 },
                new Category { Name = "Data Analytics", Slug = "data-analytics", Description = "Practical, data-driven decision-making and analytics essentials.", SortOrder = 3 });
        }

        if (!await dbContext.Courses.AnyAsync(cancellationToken))
        {
            dbContext.Courses.AddRange(
                new Course
                {
                    Title = "Introduction to Modern AI",
                    Slug = "introduction-to-modern-ai",
                    Summary = "Foundational pathway introducing modern artificial intelligence concepts, capabilities and real-world applications. Delivered in partnership with Cisco Networking Academy.",
                    Category = "Artificial Intelligence",
                    Price = 0,
                    DurationHours = 8,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Introduction to Generative AI",
                    Slug = "introduction-to-generative-ai",
                    Summary = "Practical introduction to generative AI — how it works, where it adds value, and how to apply it responsibly. Jointly recognised Cisco + UKIA pathway.",
                    Category = "Artificial Intelligence",
                    Price = 0,
                    DurationHours = 8,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Introduction to Responsible AI Skills",
                    Slug = "introduction-to-responsible-ai-skills",
                    Summary = "Build the skills to evaluate, govern and apply AI responsibly across an organisation, aligned with international best practice.",
                    Category = "Artificial Intelligence",
                    Price = 0,
                    DurationHours = 6,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Apply AI: Analyse Customer Reviews",
                    Slug = "apply-ai-analyse-customer-reviews",
                    Summary = "Applied, hands-on programme using AI techniques to analyse customer reviews and turn unstructured feedback into insight.",
                    Category = "Artificial Intelligence",
                    Price = 0,
                    DurationHours = 10,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "The Road to Intelligent Machines",
                    Slug = "the-road-to-intelligent-machines",
                    Summary = "Explores the evolution toward intelligent machines — core concepts behind machine learning and autonomous systems.",
                    Category = "Artificial Intelligence",
                    Price = 0,
                    DurationHours = 8,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Introduction to Data Science",
                    Slug = "introduction-to-data-science",
                    Summary = "Entry pathway into data science — the workflow, roles and value of data-driven decision-making for organisations.",
                    Category = "Data Science",
                    Price = 0,
                    DurationHours = 10,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Data Science Essentials with Python",
                    Slug = "data-science-essentials-with-python",
                    Summary = "Hands-on essentials of data science using Python — data manipulation, analysis and foundational modelling.",
                    Category = "Data Science",
                    Price = 0,
                    DurationHours = 15,
                    IsFeatured = false
                },
                new Course
                {
                    Title = "Data Analytics Essentials",
                    Slug = "data-analytics-essentials",
                    Summary = "Practical analytics foundations — interpreting data, building dashboards and supporting data-driven decisions.",
                    Category = "Data Analytics",
                    Price = 0,
                    DurationHours = 12,
                    IsFeatured = false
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
            """,
            cancellationToken);
    }
}
