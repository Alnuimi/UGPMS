using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;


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

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        ExceptionDetails exceptionDetails = GetExceptionDetails(exception);

        var problemDetails = new ProblemDetails
        {
            Status = (int)exceptionDetails.code,
            Type = exceptionDetails.type,
            Title = exceptionDetails.message,
            Detail = exceptionDetails.details,
        };

        if (exceptionDetails.Errors is not null)
        {
            problemDetails.Extensions["errors"] = exceptionDetails.Errors;
        }

        context.Response.StatusCode = (int)exceptionDetails.code;

        await context.Response.WriteAsJsonAsync(problemDetails);
    }
    
    private static ExceptionDetails GetExceptionDetails(Exception exception)
    {
        return exception switch
        {
            Application.Exceptions.ValidationException validationException => new ExceptionDetails(
                HttpStatusCode.BadRequest,
                "ValidationFailure",
                "Validation error",
                "One or more validation errors has occurred",
                validationException.Errors),
            KeyNotFoundException v => new ExceptionDetails(
                HttpStatusCode.NotFound,
                "NotFount",
                "This not found",
                "A not found error has accurred",
                null
                ),
            ArgumentNullException ex => new ExceptionDetails(
                HttpStatusCode.BadRequest,
                "ArgumentNullException",
                "This bad request has occurred",
                "A n ArgumentNullException has occurred",
                null), 
            ArgumentException ex => new ExceptionDetails(
                HttpStatusCode.BadRequest,
                "ArgumentException",
                "This bad request has occurred",
                "A n ArgumentException has occurred",
                null), 
            InvalidOperationException ex => new ExceptionDetails(
                HttpStatusCode.BadRequest,
                "InvalidOperationException",
                "This bad request has occurred",
                "A n InvalidOperationException has occurred",
                null), 
            UnauthorizedAccessException ex => new ExceptionDetails(
                HttpStatusCode.BadRequest,
                "UnauthorizedAccessException",
                "You are not authorized to access",
                "A n UnauthorizedAccessException has occurred",
                null), 
            _ => new ExceptionDetails(
                HttpStatusCode.InternalServerError,
                "ServerError",
                "Server error",
                "An unexpected error has occurred",
                null)
        };
    }
    internal sealed record ExceptionDetails(
        HttpStatusCode code,
        string type,
        string message,
        string details,
        IEnumerable<object>? Errors);
}

