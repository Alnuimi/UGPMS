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
        var sw = Stopwatch.StartNew();
        await _next(context);
        sw.Stop();
        
        store.Record(sw.ElapsedMilliseconds);
        
        _logger.LogInformation(
            "HTTP {Method} {Path} responded {StatusCode} in {ElapsedMs}ms",
            context.Request.Method,
            context.Request.Path,
            context.Response.StatusCode,
            sw.ElapsedMilliseconds);
    }
}
