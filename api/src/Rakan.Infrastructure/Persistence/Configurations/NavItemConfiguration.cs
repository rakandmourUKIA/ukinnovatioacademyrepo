using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class NavItemConfiguration : IEntityTypeConfiguration<NavItem>
{
    public void Configure(EntityTypeBuilder<NavItem> builder)
    {
        builder.ToTable("nav_items");
        builder.HasKey(item => item.Id);
        builder.Property(item => item.Label).HasMaxLength(80).IsRequired();
        builder.Property(item => item.Path).HasMaxLength(300).IsRequired();
        builder.Property(item => item.Location).HasMaxLength(20).IsRequired();
        builder.Property(item => item.Group).HasMaxLength(80);
        builder.HasIndex(item => new { item.Location, item.SortOrder });
    }
}
