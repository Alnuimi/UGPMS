using MediatR;
using Sila.Application.Features.SystemHealth.Dtos;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.SystemHealth.Querys;

internal sealed class GetSensitiveActivitiesQueryHandler
    : IRequestHandler<GetSensitiveActivitiesQuery, Result<List<SensitiveActivityDto>>>
{
    private readonly IAuditLogRepository _auditLogRepository;

    // Sensitive actions that should be tracked
    private static readonly HashSet<string> SensitiveActions = new()
    {
        AuditActions.RoleDeleted,
        AuditActions.PermissionAssigned,
        AuditActions.PermissionRemoved,
        AuditActions.UserRoleAssigned,
        AuditActions.UserRoleRemoved,
        AuditActions.UserPermissionAssigned,
        AuditActions.UserPermissionRemoved
    };

    // High-risk actions
    private static readonly HashSet<string> HighRiskActions = new()
    {
        AuditActions.RoleDeleted,
        AuditActions.PermissionAssigned,
        AuditActions.UserRoleAssigned,
        AuditActions.UserPermissionAssigned
    };

    public GetSensitiveActivitiesQueryHandler(IAuditLogRepository auditLogRepository)
    {
        _auditLogRepository = auditLogRepository;
    }

    public async Task<Result<List<SensitiveActivityDto>>> Handle(
        GetSensitiveActivitiesQuery request,
        CancellationToken cancellationToken)
    {
        // Get audit logs from last 7 days
        var fromDate = DateTime.UtcNow.AddDays(-7);
        var auditLogs = await _auditLogRepository.GetAllAsync(
            fromDate: fromDate,
            limit: 50,
            cancellationToken: cancellationToken);

        // Filter sensitive activities and convert to DTOs
        var sensitiveActivities = auditLogs
            .Where(log => SensitiveActions.Contains(log.Action))
            .OrderByDescending(log => log.Timestamp)
            .Select(log => new SensitiveActivityDto
            {
                Id = log.Id,
                Actor = log.UserName,
                Action = FormatAction(log.Action),
                Target = log.TargetName,
                Timestamp = log.Timestamp,
                Status = "Success", // Audit logs are only created for successful operations
                IsHighRisk = HighRiskActions.Contains(log.Action)
            })
            .ToList();

        return Result.Success(sensitiveActivities);
    }

    private static string FormatAction(string action)
    {
        return action switch
        {
            AuditActions.RoleDeleted => "Delete Role",
            AuditActions.PermissionAssigned => "Grant Permission",
            AuditActions.PermissionRemoved => "Remove Permission",
            AuditActions.UserRoleAssigned => "Assign Role",
            AuditActions.UserRoleRemoved => "Remove Role",
            AuditActions.UserPermissionAssigned => "Grant Permission",
            AuditActions.UserPermissionRemoved => "Remove Permission",
            _ => action.Replace("_", " ").Split(' ')
                .Select(word => char.ToUpper(word[0]) + word.Substring(1).ToLower())
                .Aggregate((a, b) => a + " " + b)
        };
    }
}

