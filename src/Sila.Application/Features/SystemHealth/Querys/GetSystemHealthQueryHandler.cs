using MediatR;
using Sila.Application.Features.SystemHealth.Abstractions;
using Sila.Application.Features.SystemHealth.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.SystemHealth.Querys;

internal sealed class GetSystemHealthQueryHandler
    : IRequestHandler< GetSystemHealthQuery, Result<SystemHealthDto>>
{
    private readonly ISystemHealthProvider _provider;

    public GetSystemHealthQueryHandler(ISystemHealthProvider provider)
    {
        _provider = provider;
    }
    public async Task<Result<SystemHealthDto>> Handle(
        GetSystemHealthQuery request,
        CancellationToken cancellationToken)
    {
        var activeUsers = await _provider.GetActiveUsersAsync();
        var operations = await _provider.GetDailyOperationsAsync();
        var errors = await _provider.GetCriticalErrorsAsync();
        var responseTime = await _provider.GetAverageResponseTimeAsync();

        var Status = CalculateStatusServices.CalculateStatus(errors, responseTime);

        // Skeleton فقط – لا منطق حقيقي الآن
        var systemHealth = new SystemHealthDto
        {
            Status = Status, // Online | Degraded | Down
            ActiveUsers = activeUsers,
            DailyOperations = operations,
            CriticalErrors = errors,
            ResponseTime = responseTime,
            LastUpdate = DateTime.UtcNow
        };

        return Result.Success(systemHealth);
    }
}