using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class ContactSubmissionConfiguration : IEntityTypeConfiguration<ContactSubmission>
{
    public void Configure(EntityTypeBuilder<ContactSubmission> builder)
    {
        builder.ToTable("contact_submissions");
        builder.HasKey(submission => submission.Id);
        builder.Property(submission => submission.Name).HasMaxLength(140).IsRequired();
        builder.Property(submission => submission.Email).HasMaxLength(220).IsRequired();
        builder.Property(submission => submission.Company).HasMaxLength(180);
        builder.Property(submission => submission.Message).HasMaxLength(4000).IsRequired();
    }
}
