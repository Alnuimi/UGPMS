using MediatR;
using Sila.Application.Features.Identity.AuditLogs.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.AuditLogs.Queries.GetAuditLogs;

public class GetAuditLogsQuery : IRequest<Result<List<AuditLogDto>>>
{
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
    public Guid? UserId { get; set; }
    public string? Action { get; set; }
    public int? Limit { get; set; }
}

