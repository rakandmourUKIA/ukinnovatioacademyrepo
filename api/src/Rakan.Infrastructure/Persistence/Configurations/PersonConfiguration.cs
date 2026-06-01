using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class PersonConfiguration : IEntityTypeConfiguration<Person>
{
    public void Configure(EntityTypeBuilder<Person> builder)
    {
        builder.ToTable("people");
        builder.HasKey(person => person.Id);
        builder.Property(person => person.Name).HasMaxLength(160).IsRequired();
        builder.Property(person => person.Role).HasMaxLength(180).IsRequired();
        builder.Property(person => person.Bio).HasMaxLength(2000).IsRequired();
        builder.Property(person => person.ImageUrl).HasColumnType("text");
    }
}
