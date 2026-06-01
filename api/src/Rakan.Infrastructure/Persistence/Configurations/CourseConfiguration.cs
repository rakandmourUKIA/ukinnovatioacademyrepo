using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class CourseConfiguration : IEntityTypeConfiguration<Course>
{
    public void Configure(EntityTypeBuilder<Course> builder)
    {
        builder.ToTable("courses");
        builder.HasKey(course => course.Id);
        builder.Property(course => course.Title).HasMaxLength(160).IsRequired();
        builder.Property(course => course.Slug).HasMaxLength(180).IsRequired();
        builder.Property(course => course.Summary).HasMaxLength(800).IsRequired();
        builder.Property(course => course.Category).HasMaxLength(120).IsRequired();
        builder.Property(course => course.Price).HasPrecision(10, 2);
        builder.Property(course => course.ImageUrl).HasColumnType("text");
        builder.HasIndex(course => course.Slug).IsUnique();
    }
}
