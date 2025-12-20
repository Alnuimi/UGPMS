namespace Sila.Domain.SharedKernel;

/// <summary>
/// Represents the result of an operation that can either succeed or fail
/// </summary>
public class Result
{
    public bool IsSuccess { get; private set; }
    public bool IsFailure => !IsSuccess;
    public Error? Error { get; private set; }

    protected Result(bool isSuccess, Error? error)
    {
        if (isSuccess && error != null)
            throw new InvalidOperationException("A successful result cannot have an error");

        if (!isSuccess && error == null)
            throw new InvalidOperationException("A failed result must have an error");

        IsSuccess = isSuccess;
        Error = error;
    }

    public static Result Success() => new(true, null);

    public static Result Failure(Error error) => new(false, error);

    public static Result<T> Success<T>(T value) => new(value, true, null);

    public static Result<T> Failure<T>(Error error) => new(default!, false, error);

    public static implicit operator Result(Error error) => Failure(error);
}

/// <summary>
/// Represents the result of an operation that returns a value
/// </summary>
public class Result<T> : Result
{
    private readonly T _value;

    public T Value => IsSuccess
        ? _value
        : throw new InvalidOperationException("Cannot access value of a failed result");

    internal Result(T value, bool isSuccess, Error? error)
        : base(isSuccess, error)
    {
        _value = value;
    }

    public static implicit operator Result<T>(T value) => Success(value);
    public static implicit operator Result<T>(Error error) => Failure<T>(error);
}

/// <summary>
/// Represents an error that occurred during an operation
/// </summary>
public class Error
{
    public string Code { get; }
    public string Message { get; }
    public string? Details { get; }
    public ErrorType Type { get; }

    private Error(string code, string message, ErrorType type, string? details = null)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new ArgumentException("Error code cannot be null or empty", nameof(code));

        if (string.IsNullOrWhiteSpace(message))
            throw new ArgumentException("Error message cannot be null or empty", nameof(message));

        Code = code;
        Message = message;
        Type = type;
        Details = details;
    }

    public static Error Validation(string code, string message, string? details = null)
        => new(code, message, ErrorType.Validation, details);

    public static Error NotFound(string code, string message, string? details = null)
        => new(code, message, ErrorType.NotFound, details);

    public static Error Conflict(string code, string message, string? details = null)
        => new(code, message, ErrorType.Conflict, details);

    public static Error Unauthorized(string code, string message, string? details = null)
        => new(code, message, ErrorType.Unauthorized, details);

    public static Error Forbidden(string code, string message, string? details = null)
        => new(code, message, ErrorType.Forbidden, details);

    public static Error BusinessRule(string code, string message, string? details = null)
        => new(code, message, ErrorType.BusinessRule, details);

    public static Error Internal(string code, string message, string? details = null)
        => new(code, message, ErrorType.Internal, details);

    public override string ToString() => $"{Code}: {Message}";
}

/// <summary>
/// Types of errors that can occur
/// </summary>
public enum ErrorType
{
    Validation,
    NotFound,
    Conflict,
    Unauthorized,
    Forbidden,
    BusinessRule,
    Internal
}

