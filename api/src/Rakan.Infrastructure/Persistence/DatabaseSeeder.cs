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

        if (!await dbContext.Courses.AnyAsync(cancellationToken))
        {
            dbContext.Courses.AddRange(
                new Course
                {
                    Title = "Leadership and Innovation",
                    Slug = "leadership-and-innovation",
                    Summary = "Practical leadership training for teams building modern services.",
                    Category = "Leadership",
                    Price = 499,
                    DurationHours = 16,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "Digital Transformation Essentials",
                    Slug = "digital-transformation-essentials",
                    Summary = "A focused programme for planning, measuring, and delivering digital change.",
                    Category = "Business",
                    Price = 399,
                    DurationHours = 12,
                    IsFeatured = true
                },
                new Course
                {
                    Title = "AI for Business Operations",
                    Slug = "ai-for-business-operations",
                    Summary = "Learn how to identify, validate, and govern AI use cases in day-to-day operations.",
                    Category = "Technology",
                    Price = 599,
                    DurationHours = 18,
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
