using Microsoft.EntityFrameworkCore;
using Rakan.Domain.Entities;

namespace Rakan.Application.Abstractions;

public interface IApplicationDbContext
{
    DbSet<Course> Courses { get; }
    DbSet<Category> Categories { get; }
    DbSet<TickerItem> TickerItems { get; }
    DbSet<PageContent> PageContents { get; }
    DbSet<ContactSubmission> ContactSubmissions { get; }
    DbSet<User> Users { get; }
    DbSet<Person> People { get; }
    DbSet<CourseEnquiry> CourseEnquiries { get; }
    DbSet<ContentPage> ContentPages { get; }
    DbSet<Customer> Customers { get; }
    DbSet<Enrollment> Enrollments { get; }
    DbSet<NavItem> NavItems { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
