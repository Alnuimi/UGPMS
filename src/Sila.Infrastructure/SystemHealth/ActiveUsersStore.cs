using System.Collections.Concurrent;
using Sila.Application.Features.SystemHealth.Abstractions;

namespace Sila.Infrastructure.SystemHealth;

internal sealed class ActiveUsersStore : IActiveUsersStore 
{
    private readonly ConcurrentDictionary<string, DateTime> _users = new();

    public void Touch(string userId)
    {
        _users[userId] = DateTime.UtcNow;
    }

    public int Count()
    {
        var threshold = DateTime.UtcNow.AddMinutes(-10);
        return _users.Count(x => x.Value >= threshold);
    }
}