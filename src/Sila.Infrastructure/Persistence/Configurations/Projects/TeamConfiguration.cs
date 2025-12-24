using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class TeamConfiguration : IEntityTypeConfiguration<Team>
{
    public void Configure(EntityTypeBuilder<Team> builder)
    {
        builder.ToTable("Teams");

        builder.HasKey(t => t.Id);

        builder.Property(t => t.CreatorId)
            .IsRequired(false);

        builder.Property(t => t.LeaderId)
            .IsRequired(false);

        builder.Property(t => t.ProjectId)
            .IsRequired(false);

        builder.Property(t => t.JoinLink)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(t => t.WhatsAppGroupLink)
            .IsRequired(false)
            .HasMaxLength(500);

        builder.Property(t => t.MaxMembers)
            .IsRequired()
            .HasDefaultValue(4);

        builder.HasIndex(t => t.JoinLink)
            .IsUnique();

        builder.HasIndex(t => t.CreatorId);
        builder.HasIndex(t => t.LeaderId);

        // Relationships
        builder.HasMany(t => t.Members)
            .WithOne()
            .HasForeignKey(m => m.TeamId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(t => t.JoinRequests)
            .WithOne()
            .HasForeignKey(r => r.TeamId)
            .OnDelete(DeleteBehavior.Cascade);

        // Ignore domain events
        builder.Ignore(t => t.DomainEvents);
    }
}

