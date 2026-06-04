using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class ContentPageConfiguration : IEntityTypeConfiguration<ContentPage>
{
    public void Configure(EntityTypeBuilder<ContentPage> builder)
    {
        builder.ToTable("content_pages");
        builder.HasKey(page => page.Id);
        builder.Property(page => page.Slug).HasMaxLength(220).IsRequired();
        builder.Property(page => page.Title).HasMaxLength(220).IsRequired();
        builder.Property(page => page.Status).HasMaxLength(20).IsRequired();
        builder.Property(page => page.Template).HasMaxLength(80);
        builder.Property(page => page.SeoTitle).HasMaxLength(220);
        builder.Property(page => page.SeoDescription).HasMaxLength(500);
        builder.Property(page => page.BlocksJson).HasColumnType("text").IsRequired();
        builder.HasIndex(page => page.Slug).IsUnique();
    }
}
