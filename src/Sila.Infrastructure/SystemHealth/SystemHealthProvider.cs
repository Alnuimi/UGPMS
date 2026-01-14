using Sila.Application.Features.SystemHealth.Abstractions;

namespace Sila.Infrastructure.SystemHealth;

internal sealed class SystemHealthProvider : ISystemHealthProvider
{
    private readonly IResponseTimeStore _responseTimeStore;
    private readonly IActiveUsersStore _activeUserStore;

    public SystemHealthProvider(IResponseTimeStore responseTimeStore, IActiveUsersStore activeUserStore)
    {
        _responseTimeStore = responseTimeStore;
        _activeUserStore = activeUserStore;
    }
    public Task<int> GetActiveUsersAsync()
        => Task.FromResult(_activeUserStore.Count());
      

    public Task<int> GetDailyOperationsAsync()
        => Task.FromResult(0);

    public Task<int> GetCriticalErrorsAsync()
        => Task.FromResult(0);

    public Task<int> GetAverageResponseTimeAsync()
        => Task.FromResult(_responseTimeStore.GetAverage());
}