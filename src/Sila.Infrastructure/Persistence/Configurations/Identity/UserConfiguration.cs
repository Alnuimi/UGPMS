using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sila.Domain.Identity.Entities;

namespace Sila.Infrastructure.Persistence.Configurations.Identity;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("Users");

        builder.HasKey(u => u.Id);

        builder.Property(u => u.Username)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(u => u.Email)
            .IsRequired()
            .HasMaxLength(255);

        builder.Property(u => u.PhoneNumber)
            .HasMaxLength(20);

        builder.Property(u => u.PasswordHash)
            .IsRequired()
            .HasMaxLength(500);

        // Store UserType as string
        builder.Property(u => u.UserType)
            .HasConversion(
                type => type.Value,
                value => Domain.Common.ValueObjects.UserType.FromString(value))
            .IsRequired()
            .HasMaxLength(50);

        // Store VerificationMethod as string
        builder.Property(u => u.PreferredVerificationMethod)
            .HasConversion(
                method => method.Value,
                value => Domain.Identity.ValueObjects.VerificationMethod.FromString(value))
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(u => u.EmailVerificationToken)
            .HasMaxLength(500);

        builder.Property(u => u.WhatsAppVerificationCode)
            .HasMaxLength(10);

        builder.Property(u => u.PasswordResetToken)
            .HasMaxLength(500);

        // Indexes
        builder.HasIndex(u => u.Username)
            .IsUnique();

        builder.HasIndex(u => u.Email)
            .IsUnique();

        builder.HasIndex(u => u.StudentId)
            .IsUnique()
            .HasFilter("[StudentId] IS NOT NULL");

        builder.HasIndex(u => u.StaffId)
            .IsUnique()
            .HasFilter("[StaffId] IS NOT NULL");

        // Relationships
        // builder.HasMany(u => u.UserRoles)
        //     .WithOne()
        //     .HasForeignKey("UserId")
        //     .OnDelete(DeleteBehavior.Cascade);
        builder.OwnsMany(u => u.UserRoles, ur =>
    {
    ur.ToTable("UserRoles");

    ur.WithOwner()
      .HasForeignKey("UserId");

    ur.HasKey(x => x.Id);

    ur.Property(x => x.RoleId)
      .IsRequired();

    ur.Property(x => x.AssignedDate)
      .IsRequired();

    ur.Property(x => x.CreatedAt)
      .IsRequired();

    ur.Property(x => x.UpdatedAt);

    ur.HasIndex(x => new { x.UserId, x.RoleId })
      .IsUnique();

    ur.HasIndex(x => x.RoleId);
});


        builder.HasMany(u => u.UserPermissions)
            .WithOne()
            .HasForeignKey("UserId")
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(u => u.RefreshTokens)
            .WithOne()
            .HasForeignKey("UserId")
            .OnDelete(DeleteBehavior.Cascade);
    }
}

