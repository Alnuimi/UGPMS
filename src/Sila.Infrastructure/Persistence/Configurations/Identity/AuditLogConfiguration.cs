using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Identity.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Identity;

public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.ToTable("AuditLogs");

        builder.HasKey(a => a.Id);

        builder.Property(a => a.UserId)
            .IsRequired();

        builder.Property(a => a.UserName)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.Action)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.TargetType)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(a => a.TargetId);

        builder.Property(a => a.TargetName)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(a => a.BeforeState)
            .HasColumnType("nvarchar(max)");

        builder.Property(a => a.AfterState)
            .HasColumnType("nvarchar(max)");

        builder.Property(a => a.IpAddress)
            .HasMaxLength(50);

        builder.Property(a => a.Timestamp)
            .IsRequired();

        // Indexes for common queries
        builder.HasIndex(a => a.UserId);
        builder.HasIndex(a => a.Timestamp);
        builder.HasIndex(a => a.Action);
        builder.HasIndex(a => new { a.TargetType, a.TargetId });
    }
}

