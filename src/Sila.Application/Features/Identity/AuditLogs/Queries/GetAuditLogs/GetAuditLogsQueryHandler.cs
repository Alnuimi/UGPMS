using System.Text.Json;
using MediatR;
using Sila.Application.Features.Identity.AuditLogs.Dtos;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.AuditLogs.Queries.GetAuditLogs;

internal sealed class GetAuditLogsQueryHandler : IRequestHandler<GetAuditLogsQuery, Result<List<AuditLogDto>>>
{
    private readonly IAuditLogRepository _auditLogRepository;

    public GetAuditLogsQueryHandler(IAuditLogRepository auditLogRepository)
    {
        _auditLogRepository = auditLogRepository;
    }

    public async Task<Result<List<AuditLogDto>>> Handle(GetAuditLogsQuery request, CancellationToken cancellationToken)
    {
        var auditLogs = await _auditLogRepository.GetAllAsync(
            fromDate: request.FromDate,
            toDate: request.ToDate,
            userId: request.UserId,
            action: request.Action,
            limit: request.Limit,
            cancellationToken: cancellationToken);

        var dtos = auditLogs.Select(log => new AuditLogDto
        {
            Id = log.Id,
            UserId = log.UserId,
            UserName = log.UserName,
            Action = log.Action,
            TargetType = log.TargetType,
            TargetId = log.TargetId,
            TargetName = log.TargetName,
            Before = DeserializeJson(log.BeforeState),
            After = DeserializeJson(log.AfterState),
            CreatedAt = log.Timestamp
        }).ToList();

        return Result<List<AuditLogDto>>.Success(dtos);
    }

    private static object? DeserializeJson(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return null;

        try
        {
            return JsonSerializer.Deserialize<object>(json);
        }
        catch
        {
            return json;
        }
    }
}

