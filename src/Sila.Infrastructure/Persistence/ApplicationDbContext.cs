using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Common.Entities;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Projects.Entities;
using Sila.Domain.SharedKernel;
using Sila.Application.Common.Clock;
using Newtonsoft.Json;
using Sila.Application.Exceptions;

namespace Sila.Infrastructure.Persistence;

/// <summary>
/// Application DbContext for Entity Framework Core
/// </summary>
public class ApplicationDbContext : DbContext
{
    private static readonly JsonSerializerSettings JsonSerializerSettings = new()
    {
        TypeNameHandling = TypeNameHandling.All
    };

    private readonly IMediator _mediator;
    private readonly IDateTimeProvider _dateTimeProvider;
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options,
        IMediator mediator,
        IDateTimeProvider dateTimeProvider)
        : base(options)
    {
        _mediator = mediator;
        _dateTimeProvider = dateTimeProvider;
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
    public DbSet<Room> Rooms { get; set; }
    public DbSet<Team> Teams { get; set; }
    public DbSet<TeamMember> TeamMembers { get; set; }
    public DbSet<TeamJoinRequest> TeamJoinRequests { get; set; }
    public DbSet<ProjectProposal> ProjectProposals { get; set; }
    public DbSet<Deliverable> Deliverables { get; set; }
    public DbSet<DeliverableEvaluation> DeliverableEvaluations { get; set; }

    // Common Context
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<Sila.Infrastructure.Outbox.OutboxMessage> OutboxMessages { get; set; }

    // Identity Context
    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<Permission> Permissions { get; set; }
    public DbSet<RolePermission> RolePermissions { get; set; }
    // UserRole is now an Owned Entity (configured in UserConfiguration)
    // No need for separate DbSet<UserRole>
    public DbSet<UserPermission> UserPermissions { get; set; }
    public DbSet<RefreshToken> RefreshTokens { get; set; }
    public DbSet<AuditLog> AuditLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply all entity configurations
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        // Save domain events to Outbox before saving
       try
        {
            AddDomainEventsAsOutboxMessages();

            int result = await base.SaveChangesAsync(cancellationToken);

            return result;
        }
        catch (DbUpdateConcurrencyException ex)
        {
            throw new ConcurrencyException("Concurrency exception occurred.", ex);
        }
    }

    // private void PublishDomainEventsAsync(CancellationToken cancellationToken)
    // {
    //     var aggregatesWithEvents = ChangeTracker
    //         .Entries()
    //         .Where(e => e.Entity is AggregateRoot)
    //         .Select(e => e.Entity as AggregateRoot)
    //         .Where(aggregate => aggregate != null && aggregate.DomainEvents.Any())
    //         .ToList();

    //     // Collect all domain events from aggregates
    //     var domainEvents = aggregatesWithEvents
    //         .SelectMany(aggregate => aggregate!.DomainEvents)
    //         .ToList();

    //     // Save domain events to Outbox instead of publishing directly
    //     // This ensures events are published after the transaction succeeds
    //     foreach (var domainEvent in domainEvents)
    //     {
    //         var serializedEvent = JsonSerializer.Serialize(
    //             domainEvent,
    //             domainEvent.GetType(),
    //             new JsonSerializerOptions { WriteIndented = false });

    //         var outboxMessage = OutboxMessage.Create(domainEvent, serializedEvent);
    //         OutboxMessages.Add(outboxMessage);
    //     }

    //     // Clear domain events after saving to Outbox
    //     foreach (var aggregate in aggregatesWithEvents)
    //     {
    //         aggregate?.ClearDomainEvents();
    //     }
    // }

    private void AddDomainEventsAsOutboxMessages()
    {
        var outboxMessages = ChangeTracker
            .Entries<AggregateRoot>()
            .Select(entry => entry.Entity)
            .SelectMany(entity =>
            {
                IReadOnlyList<IDomainEvent> domainEvents = entity.DomainEvents.ToList();

                entity.ClearDomainEvents();

                return domainEvents;
            })
            .Select(domainEvent => new Sila.Infrastructure.Outbox.OutboxMessage(
                Guid.NewGuid(),
                domainEvent.GetType().AssemblyQualifiedName!,
                JsonConvert.SerializeObject(domainEvent, JsonSerializerSettings),
                _dateTimeProvider.UtcNow

                ))
            .ToList();

        AddRange(outboxMessages);
    }
}

