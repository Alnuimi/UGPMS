using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class TeamMemberConfiguration : IEntityTypeConfiguration<TeamMember>
{
    public void Configure(EntityTypeBuilder<TeamMember> builder)
    {
        builder.ToTable("TeamMembers");

        builder.HasKey(m => m.Id);

        builder.Property(m => m.TeamId)
            .IsRequired();

        builder.Property(m => m.StudentId)
            .IsRequired();

        builder.Property(m => m.JoinRequestId)
            .IsRequired(false);

        builder.Property(m => m.JoinedDate)
            .IsRequired();

        builder.Property(m => m.Role)
            .IsRequired()
            .HasConversion<int>();

        builder.HasIndex(m => new { m.TeamId, m.StudentId })
            .IsUnique();

        builder.HasIndex(m => m.StudentId);
    }
}

