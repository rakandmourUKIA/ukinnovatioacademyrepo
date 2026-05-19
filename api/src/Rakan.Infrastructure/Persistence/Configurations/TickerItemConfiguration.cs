using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class TickerItemConfiguration : IEntityTypeConfiguration<TickerItem>
{
    public void Configure(EntityTypeBuilder<TickerItem> builder)
    {
        builder.ToTable("ticker_items");
        builder.HasKey(item => item.Id);
        builder.Property(item => item.Text).HasMaxLength(200).IsRequired();
    }
}
