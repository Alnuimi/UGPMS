using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Sila.Application.Common.Interfaces;
using Sila.Domain.Common;
using Sila.Domain.Identity.Entities;
using Sila.Domain.Identity.Repositories;
    
namespace Sila.Infrastructure.Identity.Services;

public class AuditService : IAuditService
{
    private readonly IAuditLogRepository _auditLogRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public AuditService(
        IAuditLogRepository auditLogRepository,
        IUnitOfWork unitOfWork,
        IHttpContextAccessor httpContextAccessor)
    {
        _auditLogRepository = auditLogRepository;
        _unitOfWork = unitOfWork;
        _httpContextAccessor = httpContextAccessor;
    }

    public async Task LogAsync(
        string action,
        string targetType,
        Guid? targetId,
        string targetName,
        object? before = null,
        object? after = null,
        CancellationToken cancellationToken = default)
    {
        var httpContext = _httpContextAccessor.HttpContext;
        
        // Get current user info from claims
        var userId = GetCurrentUserId();
        var userName = GetCurrentUserName();
        
        if (userId == Guid.Empty)
        {
            // If no user is authenticated, skip audit logging
            return;
        }

        // Serialize before/after states
        var beforeJson = SerializeToJson(before);
        var afterJson = SerializeToJson(after);
        
        // Get IP address
        var ipAddress = httpContext?.Connection?.RemoteIpAddress?.ToString();

        var auditLog = AuditLog.Create(
            userId: userId,
            userName: userName,
            action: action,
            targetType: targetType,
            targetId: targetId,
            targetName: targetName,
            beforeState: beforeJson,
            afterState: afterJson,
            ipAddress: ipAddress);

        await _auditLogRepository.AddAsync(auditLog, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = _httpContextAccessor.HttpContext?.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        return Guid.TryParse(userIdClaim, out var userId) ? userId : Guid.Empty;
    }

    private string GetCurrentUserName()
    {
        return _httpContextAccessor.HttpContext?.User
            .FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
    }

    private static string? SerializeToJson(object? obj)
    {
        if (obj == null)
            return null;

        try
        {
            return JsonSerializer.Serialize(obj, new JsonSerializerOptions
            {
                WriteIndented = false
            });
        }
        catch
        {
            return obj.ToString();
        }
    }
}

