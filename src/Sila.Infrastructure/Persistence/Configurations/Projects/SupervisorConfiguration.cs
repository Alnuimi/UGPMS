using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class SupervisorConfiguration : IEntityTypeConfiguration<Supervisor>
{
    public void Configure(EntityTypeBuilder<Supervisor> builder)
    {
        builder.ToTable("Supervisors");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.StaffId)
            .IsRequired();

        builder.Property(s => s.ProjectId)
            .IsRequired();

        builder.Property(s => s.Role)
            .IsRequired()
            .HasConversion<int>();

        builder.Property(s => s.AssignedDate)
            .IsRequired();

        builder.HasIndex(s => new { s.ProjectId, s.StaffId })
            .IsUnique();
    }
}

