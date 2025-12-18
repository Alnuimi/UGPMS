using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class ProjectProposalConfiguration : IEntityTypeConfiguration<ProjectProposal>
{
    public void Configure(EntityTypeBuilder<ProjectProposal> builder)
    {
        builder.ToTable("ProjectProposals");

        builder.HasKey(p => p.Id);

        builder.Property(p => p.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(p => p.Description)
            .IsRequired()
            .HasMaxLength(2000);

        builder.Property(p => p.ProposedBy)
            .IsRequired(false);

        builder.Property(p => p.ProposedByStaff)
            .IsRequired(false);

        builder.Property(p => p.ProposalType)
            .IsRequired()
            .HasConversion(
                v => v.Value,
                v => ProposalType.FromString(v));

        builder.Property(p => p.Status)
            .IsRequired()
            .HasConversion(
                v => v.Value,
                v => ProposalStatus.FromString(v));

        builder.Property(p => p.AssignedTeamId)
            .IsRequired(false);

        builder.Property(p => p.CreatedDate)
            .IsRequired();

        builder.HasIndex(p => p.ProposedBy);
        builder.HasIndex(p => p.ProposedByStaff);
        builder.HasIndex(p => p.AssignedTeamId);
        builder.HasIndex(p => new { p.ProposalType, p.Status });

        // Ignore domain events
        builder.Ignore(p => p.DomainEvents);
    }
}

