using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class GraduationProjectConfiguration : IEntityTypeConfiguration<GraduationProject>
{
    public void Configure(EntityTypeBuilder<GraduationProject> builder)
    {
        builder.ToTable("GraduationProjects");

        builder.HasKey(p => p.Id);

        // Store ProjectTitle as string
        builder.Property(p => p.Title)
            .HasConversion(
                title => title.Value,
                value => Domain.Projects.ValueObjects.ProjectTitle.Create(value))
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(p => p.Description)
            .IsRequired()
            .HasMaxLength(2000);

        // Store ProjectStatus as string
        builder.Property(p => p.Status)
            .HasConversion(
                status => status.Value,
                value => Domain.Projects.ValueObjects.ProjectStatus.FromString(value))
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(p => p.StudentId)
            .IsRequired(false);

        builder.Property(p => p.TeamId)
            .IsRequired(false);

        builder.Property(p => p.ProjectProposalId)
            .IsRequired(false);

        builder.Property(p => p.CreatedDate)
            .IsRequired();

        builder.Property(p => p.SubmissionDate)
            .IsRequired(false);

        builder.Property(p => p.StartedDate)
            .IsRequired(false);

        // Relationships
        builder.HasMany(p => p.Supervisors)
            .WithOne()
            .HasForeignKey(s => s.ProjectId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(p => p.DiscussionCommittees)
            .WithOne()
            .HasForeignKey(c => c.ProjectId)
            .OnDelete(DeleteBehavior.Cascade);

        // Ignore domain events in EF Core
        builder.Ignore(p => p.DomainEvents);
    }
}

