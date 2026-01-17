using System.Collections.Concurrent;
using Microsoft.Extensions.Caching.Memory;
using Sila.Application.Common.Caching;
using Sila.Application.Common.Clock;
using Sila.Application.Features.SystemHealth.Abstractions;

namespace Sila.Infrastructure.SystemHealth;

internal sealed class ActiveUsersStore : IActiveUsersStore 
{
    private const string AllUsersKey = "SystemHealth:ActiveUsers:All";
    private const string LastCleanupKey = "SystemHealth:ActiveUsers:LastCleanup";
    private readonly ICacheService _cache;
    private readonly IDateTimeProvider _dateTimeProvider;
    private readonly object _lock = new();

    public ActiveUsersStore(ICacheService cache, IDateTimeProvider dateTimeProvider)
    {
        _cache = cache;
        _dateTimeProvider = dateTimeProvider;
    }

    public void Touch(string userId)
    {
        var now = _dateTimeProvider.UtcNowOffSet;
        
        lock (_lock)
        {
            var allUsers = GetAllUsers();
            allUsers[userId] = now;
            _cache.Set(AllUsersKey, allUsers);
            
            // Periodic cleanup: every 5 minutes, remove stale entries
            DateTimeOffset lastCleanup = _cache.Get<DateTimeOffset>(LastCleanupKey);
            if (now - lastCleanup > TimeSpan.FromMinutes(5))
            {
                CleanupStaleUsers(now);
            }
        }
    }

    public int Count()
    {
        lock (_lock)
        {
            var threshold = DateTime.UtcNow.AddMinutes(-10);
            var allUsers = GetAllUsers();
            var count = allUsers.Count(x => x.Value >= threshold);
            
            // Cleanup if dictionary is getting too large (more than 1000 entries)
            if (allUsers.Count > 1000)
            {
                CleanupStaleUsers(DateTime.UtcNow);
                // Recalculate after cleanup
                allUsers = GetAllUsers();
                count = allUsers.Count(x => x.Value >= threshold);
            }
            
            return count;
        }
    }

    private ConcurrentDictionary<string, DateTimeOffset> GetAllUsers()
    {
        ConcurrentDictionary<string, DateTimeOffset>? users = _cache.Get<ConcurrentDictionary<string, DateTimeOffset>>(AllUsersKey);
        // if (!_cache.TryGetValue(AllUsersKey, out ConcurrentDictionary<string, DateTime>? users) || users == null)
        // {
        //     users = new ConcurrentDictionary<string, DateTime>();
        //     _cache.Set(AllUsersKey, users);
        // }
        return users ?? new ConcurrentDictionary<string, DateTimeOffset>();
    }

    public void Clear()
    {
        lock (_lock)
        {
            _cache.Remove(AllUsersKey);
            _cache.Remove(LastCleanupKey);
        }
    }

    private void CleanupStaleUsers(DateTimeOffset now)
    {
        var threshold = now.AddMinutes(-15); // Remove users inactive for 15+ minutes
        var allUsers = GetAllUsers();
        var keysToRemove = allUsers
            .Where(kvp => kvp.Value < threshold)
            .Select(kvp => kvp.Key)
            .ToList();

        foreach (var userId in keysToRemove)
        {
            allUsers.TryRemove(userId, out _);
        }

        if (keysToRemove.Any())
        {
            _cache.Set(AllUsersKey, allUsers);
        }

        _cache.Set(LastCleanupKey, now);
    }
}