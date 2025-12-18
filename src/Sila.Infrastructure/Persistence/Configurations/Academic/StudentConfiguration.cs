using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Academic.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Academic;

public class StudentConfiguration : IEntityTypeConfiguration<Student>
{
    public void Configure(EntityTypeBuilder<Student> builder)
    {
        builder.ToTable("Students");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.StudentNumber)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(s => s.Name)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(s => s.Email)
            .IsRequired()
            .HasMaxLength(255);

        builder.Property(s => s.DepartmentId)
            .IsRequired();

        builder.Property(s => s.EnrollmentDate)
            .IsRequired();

        builder.HasIndex(s => s.StudentNumber)
            .IsUnique();

        builder.HasIndex(s => s.Email)
            .IsUnique();
    }
}

