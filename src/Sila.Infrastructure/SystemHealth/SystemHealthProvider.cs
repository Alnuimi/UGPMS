using Sila.Application.Features.SystemHealth.Abstractions;
using Sila.Domain.Identity.Repositories;

namespace Sila.Infrastructure.SystemHealth;

internal sealed class SystemHealthProvider : ISystemHealthProvider
{
    private readonly IResponseTimeStore _responseTimeStore;
    private readonly IRefreshTokenRepository _refreshTokenRepository;

    public SystemHealthProvider(
        IResponseTimeStore responseTimeStore, 
        IRefreshTokenRepository refreshTokenRepository)
    {
        _responseTimeStore = responseTimeStore;
        _refreshTokenRepository = refreshTokenRepository;
    }

    public Task<int> GetActiveUsersAsync()
        => _refreshTokenRepository.GetActiveUsersCountAsync();

    public Task<int> GetDailyOperationsAsync()
        => Task.FromResult(0);

    public Task<int> GetCriticalErrorsAsync()
        => Task.FromResult(0);

    public Task<int> GetAverageResponseTimeAsync()
        => Task.FromResult(_responseTimeStore.GetAverage());
}