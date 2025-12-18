using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;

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
    }
}

