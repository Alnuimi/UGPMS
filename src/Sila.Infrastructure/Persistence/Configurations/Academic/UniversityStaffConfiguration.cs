using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Academic.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Academic;

public class UniversityStaffConfiguration : IEntityTypeConfiguration<UniversityStaff>
{
    public void Configure(EntityTypeBuilder<UniversityStaff> builder)
    {
        builder.ToTable("UniversityStaff");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.StaffNumber)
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

        // Store AcademicRank as string
        builder.Property(s => s.AcademicRank)
            .HasConversion(
                rank => rank.Value,
                value => Domain.Academic.ValueObjects.AcademicRank.FromString(value))
            .IsRequired()
            .HasMaxLength(50);
        
        builder.Property(s => s.IsHead)
           
            .HasDefaultValue(false);
        
        builder.HasIndex(s => s.StaffNumber)
            .IsUnique();

        builder.HasIndex(s => s.Email)
            .IsUnique();
    }
}

