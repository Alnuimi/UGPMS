using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class RoomConfiguration : IEntityTypeConfiguration<Room>
{
    public void Configure(EntityTypeBuilder<Room> builder)
    {
        builder.ToTable("Rooms");

        builder.HasKey(r => r.Id);

        builder.Property(r => r.Name)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(r => r.Location)
            .HasMaxLength(500);

        builder.Property(r => r.Capacity)
            .IsRequired();

        builder.Property(r => r.AvailableFrom)
            .HasConversion(
                time => time.HasValue ? time.Value.ToTimeSpan() : (TimeSpan?)null,
                span => span.HasValue ? TimeOnly.FromTimeSpan(span.Value) : null);

        builder.Property(r => r.AvailableTo)
            .HasConversion(
                time => time.HasValue ? time.Value.ToTimeSpan() : (TimeSpan?)null,
                span => span.HasValue ? TimeOnly.FromTimeSpan(span.Value) : null);

        builder.Property(r => r.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        // Indexes
        builder.HasIndex(r => r.IsActive);
        builder.HasIndex(r => r.Name);
    }
}

