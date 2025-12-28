using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class DeliverableConfiguration : IEntityTypeConfiguration<Deliverable>
{
    public void Configure(EntityTypeBuilder<Deliverable> builder)
    {
        builder.ToTable("Deliverables");

        builder.HasKey(d => d.Id);

        builder.Property(d => d.ProjectId)
            .IsRequired();

        builder.Property(d => d.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(d => d.Description)
            .IsRequired()
            .HasMaxLength(2000);

        builder.Property(d => d.Type)
            .IsRequired()
            .HasConversion(
                v => v.Value,
                v => DeliverableType.FromString(v));

        builder.Property(d => d.FileLink)
            .IsRequired()
            .HasMaxLength(1000);

        builder.Property(d => d.SubmittedDate)
            .IsRequired();

        // Relationships
        builder.HasMany(d => d.Evaluations)
            .WithOne()
            .HasForeignKey(e => e.DeliverableId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(d => d.ProjectId);

        // Ignore DomainEvents (inherited from AggregateRoot)
        builder.Ignore(d => d.DomainEvents);
    }
}
