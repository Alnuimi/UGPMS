using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class TeamJoinRequestConfiguration : IEntityTypeConfiguration<TeamJoinRequest>
{
    public void Configure(EntityTypeBuilder<TeamJoinRequest> builder)
    {
        builder.ToTable("TeamJoinRequests");

        builder.HasKey(r => r.Id);

        builder.Property(r => r.TeamId)
            .IsRequired();

        builder.Property(r => r.StudentId)
            .IsRequired();

        builder.Property(r => r.RequestType)
            .IsRequired()
            .HasConversion(
                v => v.Value,
                v => JoinRequestType.FromString(v));

        builder.Property(r => r.Status)
            .IsRequired()
            .HasConversion(
                v => v.Value,
                v => RequestStatus.FromString(v));

        builder.Property(r => r.RequestedDate)
            .IsRequired();

        builder.Property(r => r.RespondedDate)
            .IsRequired(false);

        builder.Property(r => r.ResponseMessage)
            .IsRequired(false)
            .HasMaxLength(500);

        builder.HasIndex(r => new { r.TeamId, r.StudentId, r.Status });
    }
}

