using Microsoft.AspNetCore.Authorization;
using Sila.Application.Common.Interfaces;
using System.Security.Claims;
namespace Sila.Api.Authorization;

public class PermissionAuthorizationHandler : AuthorizationHandler<PermissionRequirement>
{
    private readonly IPermissionService _permissionService;
    private readonly ILogger<PermissionAuthorizationHandler> _logger;

    public PermissionAuthorizationHandler(
        IPermissionService permissionService,
        ILogger<PermissionAuthorizationHandler> logger)
    {
        _permissionService = permissionService;
        _logger = logger;
    }

    protected override async Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        PermissionRequirement requirement)
    {
         // التحقق من أن المستخدم مصادق عليه
        if (!context.User.Identity?.IsAuthenticated ?? true)
        {
            _logger.LogWarning("Unauthorized access attempt - user not authenticated");
            return;
        }

        var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdClaim, out var userId))
        {
            _logger.LogWarning("Invalid user ID claim format");
            return;
        }

        // تحقّق حيّ من قاعدة البيانات
       try
        {
            var hasPermission = await _permissionService.HasPermissionAsync(
                userId, 
                requirement.PermissionName);

            if (hasPermission)
            {
                context.Succeed(requirement);
                _logger.LogDebug("Permission '{Permission}' granted for user {UserId}", 
                    requirement.PermissionName, userId);
            }
            else
            {
                _logger.LogWarning("Permission '{Permission}' denied for user {UserId}", 
                    requirement.PermissionName, userId);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking permission '{Permission}' for user {UserId}", 
                requirement.PermissionName, userId);
            // لا نمنح الصلاحية في حالة الخطأ (Fail-Safe)
        }
    }
}