namespace Sila.Application.Features.Identity.Auth.Commands;

public sealed class EmailVerificationCacheItem
{
    public Guid UserId { get; init; }
    public string Email { get; init; } = default!;
    public string Code { get; init; } = default!;
    public DateTimeOffset CreatedAtUtc { get; init; }
}