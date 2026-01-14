using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class TeamIncreaseRequestConfiguration : IEntityTypeConfiguration<TeamIncreaseRequest>
{
    public void Configure(EntityTypeBuilder<TeamIncreaseRequest> builder)
    {
        builder.ToTable("TeamIncreaseRequests");

        builder.HasKey(r => r.Id);

        builder.Property(r => r.TeamId)
            .IsRequired();

        builder.Property(r => r.RequestedBy)
            .IsRequired();

        builder.Property(r => r.Reason)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(r => r.RequestedCapacity)
            .IsRequired();

        // Store RequestStatus as string
        builder.Property(r => r.Status)
            .HasConversion(
                status => status.Value,
                value => RequestStatus.FromString(value))
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(r => r.ApprovedBy)
            .IsRequired(false);

        builder.Property(r => r.ApprovedAt)
            .IsRequired(false);

        builder.Property(r => r.RejectedBy)
            .IsRequired(false);

        builder.Property(r => r.RejectedAt)
            .IsRequired(false);

        builder.Property(r => r.RejectionReason)
            .HasMaxLength(500);

        builder.Property(r => r.FinalCapacity)
            .IsRequired(false);

        // Indexes
        builder.HasIndex(r => r.TeamId);
        builder.HasIndex(r => r.RequestedBy);
        builder.HasIndex(r => r.Status);
        builder.HasIndex(r => r.CreatedAt);

        // Composite index for counting today's requests
        builder.HasIndex(r => new { r.TeamId, r.CreatedAt });

        // Relationships
        builder.HasOne<Team>()
            .WithMany()
            .HasForeignKey(r => r.TeamId)
            .OnDelete(DeleteBehavior.Restrict);

        // Ignore domain events
        builder.Ignore(r => r.DomainEvents);
    }
}

