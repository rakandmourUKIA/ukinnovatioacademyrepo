using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> builder)
    {
        builder.ToTable("customers");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Name).HasMaxLength(140).IsRequired();
        builder.Property(c => c.Email).HasMaxLength(220).IsRequired();
        builder.Property(c => c.Mobile).HasMaxLength(60).IsRequired();
        builder.Property(c => c.PasswordHash).HasMaxLength(500).IsRequired();
        builder.HasIndex(c => c.Email).IsUnique();
    }
}
