using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Infrastructure.SystemHealth.Persistence;

namespace Sila.Infrastructure.Persistence.Configurations.SystemHealth;

public class SystemHealthSnapshotConfiguration
    : IEntityTypeConfiguration<SystemHealthSnapshot>
{
    public void Configure(EntityTypeBuilder<SystemHealthSnapshot> builder)
    {
        builder.ToTable("SystemHealthSnapshots");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.CapturedAt)
            .IsRequired();
        builder.Property(s => s.Status)
            .IsRequired()
            .HasMaxLength(50);
        
        
    }
}