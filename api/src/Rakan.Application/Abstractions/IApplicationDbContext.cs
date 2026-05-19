using Microsoft.EntityFrameworkCore;
using Rakan.Domain.Entities;

namespace Rakan.Application.Abstractions;

public interface IApplicationDbContext
{
    DbSet<Course> Courses { get; }
    DbSet<Category> Categories { get; }
    DbSet<TickerItem> TickerItems { get; }
    DbSet<ContactSubmission> ContactSubmissions { get; }
    DbSet<User> Users { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
