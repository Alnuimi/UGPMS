using Microsoft.Extensions.Logging;
using Sila.Application.Features.SystemHealth.Abstractions;

namespace Sila.Api.Middleware;

public sealed class ActiveUserMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ActiveUserMiddleware> _logger;

    public ActiveUserMiddleware(RequestDelegate next, ILogger<ActiveUserMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(
        HttpContext context,
        IActiveUsersStore store)
    {
        // Skip health check endpoint
        if (context.Request.Path.StartsWithSegments("/api/system/health"))
        {
            await _next(context);
            return;
        }

        var isAuthenticated = context.User.Identity?.IsAuthenticated ?? false;
        
        if (isAuthenticated)
        {
            // Try different claim names
            var userId = context.User.FindFirst("sub")?.Value 
                      ?? context.User.FindFirst("nameid")?.Value
                      ?? context.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            if (!string.IsNullOrEmpty(userId))
            {
                store.Touch(userId);
                _logger.LogInformation("✅ Touched active user: {UserId} for path: {Path}", userId, context.Request.Path);
            }
            else
            {
                _logger.LogWarning("⚠️ User is authenticated but no userId claim found. Available claims: {Claims}", 
                    string.Join(", ", context.User.Claims.Select(c => $"{c.Type}={c.Value}")));
            }
        }
        else
        {
            // Log for debugging - remove in production if too verbose
            if (context.Request.Path.StartsWithSegments("/api"))
            {
                _logger.LogDebug("Request to {Path} - User not authenticated", context.Request.Path);
            }
        }

        await _next(context);
    }
}