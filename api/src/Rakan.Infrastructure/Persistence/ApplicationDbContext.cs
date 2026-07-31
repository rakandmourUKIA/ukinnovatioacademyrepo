using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Domain.Common;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence;

public sealed class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
    : DbContext(options), IApplicationDbContext
{
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<TickerItem> TickerItems => Set<TickerItem>();
    public DbSet<PageContent> PageContents => Set<PageContent>();
    public DbSet<ContactSubmission> ContactSubmissions => Set<ContactSubmission>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Person> People => Set<Person>();
    public DbSet<CourseEnquiry> CourseEnquiries => Set<CourseEnquiry>();
    public DbSet<ContentPage> ContentPages => Set<ContentPage>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<NavItem> NavItems => Set<NavItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<Entity>())
        {
            if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAtUtc = DateTime.UtcNow;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
