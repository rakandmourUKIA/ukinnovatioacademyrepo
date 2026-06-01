using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class PageContentConfiguration : IEntityTypeConfiguration<PageContent>
{
    public void Configure(EntityTypeBuilder<PageContent> builder)
    {
        builder.ToTable("page_contents");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.PageKey).HasMaxLength(80).IsRequired();
        builder.HasIndex(p => p.PageKey).IsUnique();
        builder.Property(p => p.ContentJson).IsRequired();
    }
}
