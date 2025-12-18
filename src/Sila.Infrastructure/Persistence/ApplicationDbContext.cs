using Microsoft.EntityFrameworkCore;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Common.Entities;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Projects.Entities;

namespace Sila.Infrastructure.Persistence;

/// <summary>
/// Application DbContext for Entity Framework Core
/// </summary>
public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    // Academic Context
    public DbSet<College> Colleges { get; set; }
    public DbSet<Department> Departments { get; set; }
    public DbSet<Student> Students { get; set; }
    public DbSet<UniversityStaff> UniversityStaff { get; set; }

    // Projects Context
    public DbSet<GraduationProject> GraduationProjects { get; set; }
    public DbSet<Supervisor> Supervisors { get; set; }
    public DbSet<DiscussionCommittee> DiscussionCommittees { get; set; }
    public DbSet<Team> Teams { get; set; }
    public DbSet<TeamMember> TeamMembers { get; set; }
    public DbSet<TeamJoinRequest> TeamJoinRequests { get; set; }
    public DbSet<ProjectProposal> ProjectProposals { get; set; }
    public DbSet<Deliverable> Deliverables { get; set; }
    public DbSet<DeliverableEvaluation> DeliverableEvaluations { get; set; }

    // Common Context
    public DbSet<Notification> Notifications { get; set; }

    // Identity Context
    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<Permission> Permissions { get; set; }
    public DbSet<RolePermission> RolePermissions { get; set; }
    public DbSet<UserRole> UserRoles { get; set; }
    public DbSet<UserPermission> UserPermissions { get; set; }
    public DbSet<RefreshToken> RefreshTokens { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply all entity configurations
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        // Publish domain events before saving
        await PublishDomainEventsAsync(cancellationToken);

        return await base.SaveChangesAsync(cancellationToken);
    }

    private async Task PublishDomainEventsAsync(CancellationToken cancellationToken)
    {
        var aggregatesWithEvents = ChangeTracker
            .Entries()
            .Where(e => e.Entity is Domain.SharedKernel.AggregateRoot)
            .Select(e => e.Entity as Domain.SharedKernel.AggregateRoot)
            .Where(aggregate => aggregate != null && aggregate.DomainEvents.Any())
            .ToList();

        // TODO: Publish domain events through mediator or event bus
        // For now, we'll just clear them
        foreach (var aggregate in aggregatesWithEvents)
        {
            aggregate?.ClearDomainEvents();
        }

        await Task.CompletedTask;
    }
}

