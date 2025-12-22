using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Identity.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Identity;

public class UserPermissionConfiguration : IEntityTypeConfiguration<UserPermission>
{
    public void Configure(EntityTypeBuilder<UserPermission> builder)
    {
        builder.ToTable("UserPermissions");

        builder.HasKey(up => up.Id);

        builder.Property(up => up.UserId)
            .IsRequired();

        builder.Property(up => up.PermissionId)
            .IsRequired();

        builder.Property(up => up.AssignedDate)
            .IsRequired();

        builder.HasIndex(up => new { up.UserId, up.PermissionId })
            .IsUnique();

        // إضافة index منفصل على UserId لتحسين الأداء
        builder.HasIndex(up => up.UserId);

        // إضافة index منفصل على PermissionId لتحسين الأداء
        builder.HasIndex(up => up.PermissionId);
    }
}

