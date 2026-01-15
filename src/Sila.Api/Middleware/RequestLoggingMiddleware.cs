using System.Diagnostics;
using Sila.Application.Features.SystemHealth.Abstractions;

namespace Sila.Api.Middleware;
public sealed class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;
    
    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task Invoke(HttpContext context, IResponseTimeStore store)
    {
        // Skip health check endpoint to avoid noise
        if (context.Request.Path.StartsWithSegments("/api/system/health"))
        {
            await _next(context);
            return;
        }

        var sw = Stopwatch.StartNew();
        try
        {
            await _next(context);
        }
        finally
        {
            sw.Stop();
            
            // Record response time for all requests (API, static files, etc.)
            // Only record successful or client error responses (not server errors that might be retried)
            if (context.Response.StatusCode < 500)
            {
                store.Record(sw.ElapsedMilliseconds);
            }
        }
    }
}
