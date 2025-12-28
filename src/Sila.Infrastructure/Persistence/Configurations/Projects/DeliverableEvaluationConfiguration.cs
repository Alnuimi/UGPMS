using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.ValueObjects;

namespace Sila.Infrastructure.Persistence.Configurations.Projects;

public class DeliverableEvaluationConfiguration : IEntityTypeConfiguration<DeliverableEvaluation>
{
    public void Configure(EntityTypeBuilder<DeliverableEvaluation> builder)
    {
        builder.ToTable("DeliverableEvaluations");

        builder.HasKey(e => e.Id);

        builder.Property(e => e.DeliverableId)
            .IsRequired();

        builder.Property(e => e.EvaluatedBy)
            .IsRequired();

        builder.Property(e => e.Status)
            .IsRequired()
            .HasConversion(
                v => v.Value,
                v => EvaluationStatus.FromString(v))
            .HasMaxLength(50);

        builder.Property(e => e.Score)
            .IsRequired(false)
            .HasPrecision(5, 2);

        builder.Property(e => e.Comments)
            .IsRequired(false)
            .HasMaxLength(2000);

        builder.Property(e => e.EvaluationDate)
            .IsRequired();

        builder.HasIndex(e => e.DeliverableId);
        builder.HasIndex(e => e.EvaluatedBy);
    }
}
