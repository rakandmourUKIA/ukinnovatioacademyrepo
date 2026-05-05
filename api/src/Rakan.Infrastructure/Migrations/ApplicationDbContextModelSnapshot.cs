using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Rakan.Infrastructure.Persistence;

#nullable disable

namespace Rakan.Infrastructure.Migrations;

[DbContext(typeof(ApplicationDbContext))]
partial class ApplicationDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
    {
        modelBuilder.HasAnnotation("ProductVersion", "8.0.10");

        modelBuilder.Entity("Rakan.Domain.Entities.ContactSubmission", b =>
        {
            b.Property<Guid>("Id").ValueGeneratedOnAdd().HasColumnType("uuid");
            b.Property<string>("Company").HasMaxLength(180).HasColumnType("character varying(180)");
            b.Property<DateTime>("CreatedAtUtc").HasColumnType("timestamp with time zone");
            b.Property<string>("Email").IsRequired().HasMaxLength(220).HasColumnType("character varying(220)");
            b.Property<string>("Message").IsRequired().HasMaxLength(4000).HasColumnType("character varying(4000)");
            b.Property<string>("Name").IsRequired().HasMaxLength(140).HasColumnType("character varying(140)");
            b.Property<DateTime?>("UpdatedAtUtc").HasColumnType("timestamp with time zone");
            b.HasKey("Id");
            b.ToTable("contact_submissions");
        });

        modelBuilder.Entity("Rakan.Domain.Entities.Course", b =>
        {
            b.Property<Guid>("Id").ValueGeneratedOnAdd().HasColumnType("uuid");
            b.Property<string>("Category").IsRequired().HasMaxLength(120).HasColumnType("character varying(120)");
            b.Property<DateTime>("CreatedAtUtc").HasColumnType("timestamp with time zone");
            b.Property<int>("DurationHours").HasColumnType("integer");
            b.Property<bool>("IsFeatured").HasColumnType("boolean");
            b.Property<decimal>("Price").HasPrecision(10, 2).HasColumnType("numeric(10,2)");
            b.Property<string>("Slug").IsRequired().HasMaxLength(180).HasColumnType("character varying(180)");
            b.Property<string>("Summary").IsRequired().HasMaxLength(800).HasColumnType("character varying(800)");
            b.Property<string>("Title").IsRequired().HasMaxLength(160).HasColumnType("character varying(160)");
            b.Property<DateTime?>("UpdatedAtUtc").HasColumnType("timestamp with time zone");
            b.HasKey("Id");
            b.HasIndex("Slug").IsUnique();
            b.ToTable("courses");
        });

        modelBuilder.Entity("Rakan.Domain.Entities.User", b =>
        {
            b.Property<Guid>("Id").ValueGeneratedOnAdd().HasColumnType("uuid");
            b.Property<DateTime>("CreatedAtUtc").HasColumnType("timestamp with time zone");
            b.Property<string>("Email").IsRequired().HasMaxLength(220).HasColumnType("character varying(220)");
            b.Property<string>("PasswordHash").IsRequired().HasMaxLength(500).HasColumnType("character varying(500)");
            b.Property<string>("Role").IsRequired().HasMaxLength(80).HasColumnType("character varying(80)");
            b.Property<DateTime?>("UpdatedAtUtc").HasColumnType("timestamp with time zone");
            b.HasKey("Id");
            b.HasIndex("Email").IsUnique();
            b.ToTable("users");
        });
    }
}
