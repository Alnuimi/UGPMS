using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.Memory;

namespace Sila.Infrastructure.Caching;

public static class CacheOptions
{
    public static DistributedCacheEntryOptions DefaultExpiration => new()
    {
        AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(1)
    };
    public static MemoryCacheEntryOptions MemoryDefaultExpiration => new()
    {
        AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(1)
    };
    public static DistributedCacheEntryOptions Create(TimeSpan? expiration) =>
        expiration is not null ?
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = expiration } :
            DefaultExpiration;
    
    public static MemoryCacheEntryOptions CreateMemoryOption(TimeSpan? expiration)=>
        expiration is not null ? new MemoryCacheEntryOptions{AbsoluteExpirationRelativeToNow = expiration}:
            MemoryDefaultExpiration;
}