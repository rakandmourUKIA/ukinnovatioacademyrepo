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
}
