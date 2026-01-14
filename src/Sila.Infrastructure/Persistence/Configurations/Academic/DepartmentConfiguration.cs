using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Academic.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Academic;

public class DepartmentConfiguration : IEntityTypeConfiguration<Department>
{
    public void Configure(EntityTypeBuilder<Department> builder)
    {
        builder.ToTable("Departments");

        builder.HasKey(d => d.Id);

        builder.Property(d => d.Name)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(d => d.Code)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(d => d.CollegeId)
            .IsRequired();

        builder.Property(d => d.HeadId)
            .IsRequired(false);

        // Configure TeamSettings as owned entity (value object)
        builder.OwnsOne(d => d.TeamSettings, ts =>
        {
            ts.Property(t => t.DefaultMaxMembers)
                .IsRequired()
                .HasDefaultValue(5)
                .HasColumnName("DefaultMaxMembers");
        });

        builder.HasIndex(d => d.Code)
            .IsUnique();

        // Relationships
        builder.HasMany(d => d.Students)
            .WithOne()
            .HasForeignKey(s => s.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        // Ignore domain events in EF Core
        builder.Ignore(d => d.DomainEvents);
    }
}

