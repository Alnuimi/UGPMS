using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Common.Entities;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Projects.Entities;
using Sila.Domain.SharedKernel;
using Sila.Application.Common.Clock;
using Newtonsoft.Json;
using Sila.Application.Exceptions;
using Sila.Domain.Common;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Microsoft.EntityFrameworkCore.Metadata;
using Sila.Infrastructure.SystemHealth.Persistence;

namespace Sila.Infrastructure.Persistence;

/// <summary>
/// Application DbContext for Entity Framework Core
/// </summary>
public class ApplicationDbContext : DbContext
{
    private readonly List<IDomainEvent> _applicationEvents = new();
    private static readonly JsonSerializerSettings JsonSerializerSettings = new()
    {
        TypeNameHandling = TypeNameHandling.All
    };
    private readonly ILogger<ApplicationDbContext> _logger;
    private readonly IMediator _mediator;
    private readonly IDateTimeProvider _dateTimeProvider;
    public ApplicationDbContext(
        ILogger<ApplicationDbContext> logger,
        DbContextOptions<ApplicationDbContext> options,
        IMediator mediator,
        IDateTimeProvider dateTimeProvider)
        : base(options)
    {
        _logger = logger;
        _mediator = mediator;
        _dateTimeProvider = dateTimeProvider;
    }
    public void AddApplicationEvent(IDomainEvent appEvent)
    {
        _applicationEvents.Add(appEvent);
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
    public DbSet<TeamIncreaseRequest> TeamIncreaseRequests { get; set; }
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
    
    // System Health 
    public DbSet<SystemHealthSnapshot> SystemHealthSnapshots { get; set; }


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
       

        // Apply all entity configurations
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);
        base.OnModelCreating(modelBuilder);

        // Converter غير-nullable
    
    //      // Converter للـ non-nullable DateTime
    // var conv = new ValueConverter<DateTime, DateTimeOffset>(
    //     v => new DateTimeOffset(DateTime.SpecifyKind(v, DateTimeKind.Utc)),
    //     v => v.UtcDateTime);

    // // Converter للـ nullable DateTime?
    // var convNullable = new ValueConverter<DateTime?, DateTimeOffset?>(
    //     v => v.HasValue ? new DateTimeOffset(DateTime.SpecifyKind(v.Value, DateTimeKind.Utc)) : (DateTimeOffset?)null,
    //     v => v.HasValue ? (DateTime?)v.Value.UtcDateTime : (DateTime?)null);

    // foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    // {
    //     var tableName = entityType.GetTableName() ?? "(no table)";
    //     var schema = entityType.GetSchema() ?? "dbo";
    //     var tableId = StoreObjectIdentifier.Table(tableName, schema);

    //     foreach (var prop in entityType.GetProperties())
    //     {
    //         // نطبق المحولات على الخصائص من نوع DateTime أو Nullable<DateTime>
    //         if (prop.ClrType == typeof(DateTime))
    //         {
    //             // يمكن فحص نوع العمود لو أردت تطبيق فقط حيث العمود datetimeoffset
    //             string? colType = null;
    //             try { colType = prop.GetColumnType(tableId) ?? prop.GetColumnType(); } catch { colType = prop.GetColumnType(); }

    //             if (string.IsNullOrEmpty(colType) || colType.Contains("datetimeoffset", StringComparison.OrdinalIgnoreCase))
    //             {
    //                 prop.SetValueConverter(conv);
    //                 prop.SetColumnType("datetimeoffset");
    //             }
    //         }
    //         else if (prop.ClrType == typeof(DateTime?))
    //         {
    //             string? colType = null;
    //             try { colType = prop.GetColumnType(tableId) ?? prop.GetColumnType(); } catch { colType = prop.GetColumnType(); }

    //             if (string.IsNullOrEmpty(colType) || colType.Contains("datetimeoffset", StringComparison.OrdinalIgnoreCase))
    //             {
    //                 prop.SetValueConverter(convNullable);
    //                 prop.SetColumnType("datetimeoffset");
    //             }
    //         }
    //     }
    // }

    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        // Save domain events to Outbox before saving
       try
        {
            // AddDomainEventsAsOutboxMessages();
            ConvertEventsToOutboxMessages();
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
    
    private void ConvertEventsToOutboxMessages2()
    {
        // 1. استخراج أحداث الدومين من الكيانات (كودك الأصلي مع تعديل بسيط)
        var domainEvents = ChangeTracker
            .Entries<AggregateRoot>()
            .Select(x => x.Entity)
            .SelectMany(entity => {
                var events = entity.DomainEvents.ToList();
                entity.ClearDomainEvents();
                return events;
            }).ToList();

        // 2. دمجها مع أحداث الـ Application
        var allEvents = domainEvents.Concat(_applicationEvents).ToList();
        
        if (!allEvents.Any()) return;

        // 3. تحويل الجميع إلى OutboxMessages
        var outboxMessages = allEvents.Select(domainEvent => new Sila.Infrastructure.Outbox.OutboxMessage(
            Guid.NewGuid(),
            domainEvent.GetType().AssemblyQualifiedName!,
            JsonConvert.SerializeObject(domainEvent, JsonSerializerSettings),
            _dateTimeProvider.UtcNow
        )).ToList();

        AddRange(outboxMessages);
        
        // مسح قائمة أحداث الـ Application بعد التحويل
        _applicationEvents.Clear();
    }
    
    private void ConvertEventsToOutboxMessages()
    {
        // أولاً: استخراج أحداث الدومين من الكيانات (كودك الأصلي)
        var domainEventsFromEntities = ChangeTracker
            .Entries<AggregateRoot>()
            .Select(entry => entry.Entity)
            .SelectMany(entity =>
            {
                var events = entity.DomainEvents.ToList();
                entity.ClearDomainEvents(); // مسحها لتجنب التكرار
                return events;
            })
            .ToList();

        // ثانياً: دمج أحداث الدومين مع أحداث الـ Application المضافة يدوياً
        var allEvents = domainEventsFromEntities.Concat(_applicationEvents).ToList();
        _logger.LogWarning("allEvents :{allEvents}", allEvents);
        if (!allEvents.Any()) return;

        // ثالثاً: تحويل كل الأحداث (مهما كان مصدرها) إلى OutboxMessages
        var outboxMessages = allEvents.Select(domainEvent => new  Sila.Infrastructure.Outbox.OutboxMessage(
            Guid.NewGuid(),
            domainEvent.GetType().AssemblyQualifiedName!,
            JsonConvert.SerializeObject(domainEvent,JsonSerializerSettings),
            _dateTimeProvider.UtcNow
        )).ToList();

        // رابعاً: إضافتها للـ DbSet ليتم حفظها مع الـ Transaction الحالية
        AddRange(outboxMessages);

        // خامساً: تنظيف القائمة المؤقتة لأحداث الـ Application
        _applicationEvents.Clear();
    }
}

