using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class DiscussionCommitteeConfiguration : IEntityTypeConfiguration<DiscussionCommittee>
{
    public void Configure(EntityTypeBuilder<DiscussionCommittee> builder)
    {
        builder.ToTable("DiscussionCommittees");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.ProjectId)
            .IsRequired();

        builder.Property(c => c.ChairpersonId)
            .IsRequired();

        builder.Property(c => c.ScheduledDate)
            .IsRequired(false);

        // Store MemberIds as JSON or use a separate table
        // For simplicity, we'll use a comma-separated string
        builder.Property(c => c.MemberIds)
            .HasConversion(
                ids => string.Join(",", ids),
                value => !string.IsNullOrEmpty(value)
                    ? value.Split(',', StringSplitOptions.RemoveEmptyEntries)
                        .Select(Guid.Parse)
                        .ToList()
                    : new List<Guid>(),
                new ValueComparer<IReadOnlyCollection<Guid>>(
                    (c1, c2) => c1 != null && c2 != null && c1.SequenceEqual(c2),
                    c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
                    c => c.ToList()))
            .IsRequired()
            .HasMaxLength(500);

        // Status as Value Object
        builder.Property(c => c.Status)
            .HasConversion(
                status => status.Value,
                value => DiscussionStatus.FromString(value))
            .IsRequired()
            .HasMaxLength(50);

        // RoomId (nullable foreign key)
        builder.Property(c => c.RoomId)
            .IsRequired(false);

        builder.HasOne<Room>()
            .WithMany()
            .HasForeignKey(c => c.RoomId)
            .OnDelete(DeleteBehavior.SetNull);

        // ProposedBy, ApprovedBy, ChangedBy (nullable)
        builder.Property(c => c.ProposedBy)
            .IsRequired(false);

        builder.Property(c => c.ApprovedBy)
            .IsRequired(false);

        builder.Property(c => c.ApprovedAt)
            .IsRequired(false);

        builder.Property(c => c.CancellationReason)
            .HasMaxLength(1000)
            .IsRequired(false);

        builder.Property(c => c.ChangedBy)
            .IsRequired(false);

        builder.Property(c => c.ChangedAt)
            .IsRequired(false);

        // Indexes
        builder.HasIndex(c => c.ProjectId);
        builder.HasIndex(c => c.Status);
        builder.HasIndex(c => c.RoomId);
        builder.HasIndex(c => c.ScheduledDate);
    }
}

