using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Rakan.Domain.Entities;

namespace Rakan.Infrastructure.Persistence.Configurations;

public sealed class CourseEnquiryConfiguration : IEntityTypeConfiguration<CourseEnquiry>
{
    public void Configure(EntityTypeBuilder<CourseEnquiry> builder)
    {
        builder.ToTable("course_enquiries");
        builder.HasKey(enquiry => enquiry.Id);
        builder.Property(enquiry => enquiry.CourseId);
        builder.Property(enquiry => enquiry.CourseTitle).HasMaxLength(220).IsRequired();
        builder.Property(enquiry => enquiry.CourseSlug).HasMaxLength(220).IsRequired();
        builder.Property(enquiry => enquiry.Name).HasMaxLength(140).IsRequired();
        builder.Property(enquiry => enquiry.Email).HasMaxLength(220).IsRequired();
        builder.Property(enquiry => enquiry.Phone).HasMaxLength(60).IsRequired();
        builder.Property(enquiry => enquiry.Message).HasMaxLength(4000).IsRequired();
        builder.HasIndex(enquiry => enquiry.CourseId);
        builder.HasIndex(enquiry => enquiry.CreatedAtUtc);
    }
}
