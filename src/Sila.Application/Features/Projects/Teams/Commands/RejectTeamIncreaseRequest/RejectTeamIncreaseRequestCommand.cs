using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectTeamIncreaseRequest;

public class RejectTeamIncreaseRequestCommand : IRequest<Result>
{
    public Guid RequestId { get; set; }
    public Guid StaffId { get; set; } // Department head ID (from controller)
    public string? RejectionReason { get; set; }
}

