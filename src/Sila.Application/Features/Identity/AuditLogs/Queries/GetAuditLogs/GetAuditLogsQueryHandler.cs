using System.Text.Json;
using MediatR;
using Sila.Application.Features.Identity.AuditLogs.Dtos;
using Sila.Domain.Identity.Repositories;
using Sila.Domain.SharedKernel;
using Microsoft.Extensions.Logging;

namespace Sila.Application.Features.Identity.AuditLogs.Queries.GetAuditLogs;

internal sealed class GetAuditLogsQueryHandler : IRequestHandler<GetAuditLogsQuery, Result<List<AuditLogDto>>>
{
    private readonly IAuditLogRepository _auditLogRepository;
    private readonly ILogger<GetAuditLogsQueryHandler> _logger;
    public GetAuditLogsQueryHandler(
        IAuditLogRepository auditLogRepository,
        ILogger<GetAuditLogsQueryHandler> logger)
    {
        _auditLogRepository = auditLogRepository;
        _logger = logger;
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
        
        if (auditLogs == null)
        {
            _logger.LogWarning("No audit logs found");
            return Result<List<AuditLogDto>>.Success(new List<AuditLogDto>());
        }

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
        
        
        return Result.Success(dtos);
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

