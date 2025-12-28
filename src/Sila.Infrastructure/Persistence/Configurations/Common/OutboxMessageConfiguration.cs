using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Common.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Common;

public class OutboxMessageConfiguration : IEntityTypeConfiguration<Sila.Infrastructure.Outbox.OutboxMessage>
{
    public void Configure(EntityTypeBuilder<Sila.Infrastructure.Outbox.OutboxMessage> builder)
    {
        builder.ToTable("OutboxMessages");

        builder.HasKey(o => o.Id);

        builder.Property(o => o.Type)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(o => o.Content)
            .IsRequired()
            .HasColumnType("nvarchar(max)");

        builder.Property(o => o.OccurredOn)
            .IsRequired();

        builder.Property(o => o.ProcessedOn)
            .IsRequired(false);

        builder.Property(o => o.Error)
            .IsRequired(false)
            .HasMaxLength(2000);

        // Index for efficient querying of unprocessed messages
        builder.HasIndex(o => o.ProcessedOn)
            .HasFilter("[ProcessedOn] IS NULL");

        // Index for ordering by occurrence time
        builder.HasIndex(o => o.OccurredOn);
    }
}

