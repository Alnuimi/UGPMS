namespace Sila.Application.Common.Caching;

public static  class CacheKeys
{
    public static string EmailVerification(Guid userId, string email)
        => $"email-verification:{userId:N}:{email.ToLowerInvariant()}";
}