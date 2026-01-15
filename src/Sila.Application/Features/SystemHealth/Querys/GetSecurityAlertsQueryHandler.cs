using MediatR;
using Sila.Application.Features.SystemHealth.Dtos;
using Sila.Domain.Common.ValueObjects;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.SystemHealth.Querys;

internal sealed class GetSecurityAlertsQueryHandler
    : IRequestHandler<GetSecurityAlertsQuery, Result<List<SecurityAlertDto>>>
{
    private readonly IUserRepository _userRepository;
    private readonly IAuditLogRepository _auditLogRepository;

    // Permission-related actions for PermissionChange alerts
    private static readonly HashSet<string> PermissionChangeActions = new()
    {
        AuditActions.PermissionAssigned,
        AuditActions.PermissionRemoved,
        AuditActions.UserPermissionAssigned,
        AuditActions.UserPermissionRemoved
    };

    // Admin-related actions for AdminActivity alerts
    private static readonly HashSet<string> AdminActivityActions = new()
    {
        AuditActions.RoleDeleted,
        AuditActions.UserRoleAssigned,
        AuditActions.UserRoleRemoved
    };

    public GetSecurityAlertsQueryHandler(
        IUserRepository userRepository,
        IAuditLogRepository auditLogRepository)
    {
        _userRepository = userRepository;
        _auditLogRepository = auditLogRepository;
    }

    public async Task<Result<List<SecurityAlertDto>>> Handle(
        GetSecurityAlertsQuery request,
        CancellationToken cancellationToken)
    {
        var alerts = new List<SecurityAlertDto>();

        // 1. LoginFailure Alerts (High Severity)
        var allUsers = await _userRepository.GetAllAsync(cancellationToken);
        var usersList = allUsers.ToList();

        // Users with locked accounts
        var lockedUsers = usersList
            .Where(u => u.IsLocked && u.LockedUntil.HasValue && u.LockedUntil.Value > DateTimeOffset.UtcNow)
            .ToList();

        foreach (var user in lockedUsers)
        {
            alerts.Add(new SecurityAlertDto
            {
                Id = Guid.NewGuid(),
                Type = "LoginFailure",
                Severity = "High",
                Message = "Account locked due to multiple failed login attempts",
                Timestamp = user.LockedUntil!.Value,
                Details = $"User: {user.Username}, Locked until: {user.LockedUntil.Value:yyyy-MM-dd HH:mm:ss}"
            });
        }

        // Users with high failed login attempts (but not yet locked)
        var usersWithHighFailedAttempts = usersList
            .Where(u => u.FailedLoginAttempts >= 3 && !u.IsLocked)
            .ToList();

        foreach (var user in usersWithHighFailedAttempts)
        {
            alerts.Add(new SecurityAlertDto
            {
                Id = Guid.NewGuid(),
                Type = "LoginFailure",
                Severity = "High",
                Message = "Multiple failed login attempts detected",
                Timestamp = DateTimeOffset.UtcNow, // Approximate - we don't track exact time
                Details = $"User: {user.Username}, Failed attempts: {user.FailedLoginAttempts}"
            });
        }

        // 2. PermissionChange Alerts (Medium Severity)
        var fromDate = DateTime.UtcNow.AddHours(-24);
        var auditLogs = await _auditLogRepository.GetAllAsync(
            fromDate: fromDate,
            limit: 100,
            cancellationToken: cancellationToken);

        var permissionChangeLogs = auditLogs
            .Where(log => PermissionChangeActions.Contains(log.Action))
            .OrderByDescending(log => log.Timestamp)
            .Take(10) // Limit to 10 most recent
            .ToList();

        foreach (var log in permissionChangeLogs)
        {
            alerts.Add(new SecurityAlertDto
            {
                Id = log.Id,
                Type = "PermissionChange",
                Severity = "Medium",
                Message = "Unusual permission modification",
                Timestamp = log.Timestamp,
                Details = $"Action: {FormatAction(log.Action)}, Target: {log.TargetName}, User: {log.UserName}"
            });
        }

        // 3. AdminActivity Alerts (Medium Severity)
        var adminActivityLogs = auditLogs
            .Where(log => AdminActivityActions.Contains(log.Action))
            .OrderByDescending(log => log.Timestamp)
            .Take(10) // Limit to 10 most recent
            .ToList();

        foreach (var log in adminActivityLogs)
        {
            alerts.Add(new SecurityAlertDto
            {
                Id = log.Id,
                Type = "AdminActivity",
                Severity = "Medium",
                Message = "Admin activity detected",
                Timestamp = log.Timestamp,
                Details = $"Action: {FormatAction(log.Action)}, Target: {log.TargetName}, User: {log.UserName}"
            });
        }

        // Sort by timestamp (most recent first) and limit to 20 alerts
        var sortedAlerts = alerts
            .OrderByDescending(a => a.Timestamp)
            .Take(20)
            .ToList();

        return Result.Success(sortedAlerts);
    }

    private static string FormatAction(string action)
    {
        return action switch
        {
            AuditActions.PermissionAssigned => "Grant Permission",
            AuditActions.PermissionRemoved => "Remove Permission",
            AuditActions.UserPermissionAssigned => "Grant User Permission",
            AuditActions.UserPermissionRemoved => "Remove User Permission",
            AuditActions.RoleDeleted => "Delete Role",
            AuditActions.UserRoleAssigned => "Assign Role",
            AuditActions.UserRoleRemoved => "Remove Role",
            _ => action.Replace("_", " ").Split(' ')
                .Select(word => char.ToUpper(word[0]) + word.Substring(1).ToLower())
                .Aggregate((a, b) => a + " " + b)
        };
    }
}

