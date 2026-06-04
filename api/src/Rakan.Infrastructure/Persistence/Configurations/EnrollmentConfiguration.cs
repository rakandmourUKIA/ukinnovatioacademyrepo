using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class EnrollmentConfiguration : IEntityTypeConfiguration<Enrollment>
{
    public void Configure(EntityTypeBuilder<Enrollment> builder)
    {
        builder.ToTable("enrollments");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.CustomerId);
        builder.Property(e => e.CustomerName).HasMaxLength(140).IsRequired();
        builder.Property(e => e.CustomerEmail).HasMaxLength(220).IsRequired();
        builder.Property(e => e.CourseId);
        builder.Property(e => e.CourseTitle).HasMaxLength(220).IsRequired();
        builder.Property(e => e.CourseSlug).HasMaxLength(220).IsRequired();
        builder.Property(e => e.Status).HasMaxLength(20).IsRequired();
        builder.Property(e => e.Message).HasMaxLength(2000);
        builder.Property(e => e.CouponCode).HasMaxLength(120);
        builder.Property(e => e.AdminNote).HasMaxLength(2000);
        builder.HasIndex(e => e.CustomerId);
        builder.HasIndex(e => e.CourseId);
        // A customer can only have ONE active request per course (re-applying replaces the old one).
        builder.HasIndex(e => new { e.CustomerId, e.CourseId }).IsUnique();
    }
}
