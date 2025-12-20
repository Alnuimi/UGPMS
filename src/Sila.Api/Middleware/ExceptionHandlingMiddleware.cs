using System.Net;
using System.Text.Json;
using FluentValidation;

namespace Sila.Api.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An unhandled exception occurred");
            await HandleExceptionAsync(context, ex);
        }
    }

    private Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var code = HttpStatusCode.InternalServerError;
        var message = "حدث خطأ ما";
        var details = (string?)null;

        switch (exception)
        {
            case ValidationException validationException:
                code = HttpStatusCode.BadRequest;
                message = "Validation failed";
                details = JsonSerializer.Serialize(validationException.Errors.Select(e => new
                {
                    propertyName = e.PropertyName,
                    errorMessage = e.ErrorMessage,
                    attemptedValue = e.AttemptedValue
                }), new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase });
                break;

            case KeyNotFoundException:
                code = HttpStatusCode.NotFound;
                message = exception.Message;
                break;

            case ArgumentNullException:
            case ArgumentException:
            case InvalidOperationException:
                code = HttpStatusCode.BadRequest;
                message = exception.Message;
                break;

            case UnauthorizedAccessException:
                code = HttpStatusCode.Unauthorized;
                message = "غير مصرح لك بالوصول";
                break;

            default:
                message = exception.Message;
                details = exception.ToString();
                _logger.LogError(exception, "Unhandled exception occurred: {Message}", exception.Message);
                break;
        }

        var isDevelopment = context.RequestServices.GetService<IHostEnvironment>()?.IsDevelopment() == true;
        
        var response = new
        {
            message,
            details = isDevelopment ? details : null,
            stackTrace = isDevelopment ? exception.StackTrace : null,
            innerException = isDevelopment && exception.InnerException != null 
                ? exception.InnerException.Message 
                : null
        };

        var result = JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)code;

        return context.Response.WriteAsync(result);
    }
}

