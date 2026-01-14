using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveTeamIncreaseRequest;

public class ApproveTeamIncreaseRequestCommand : IRequest<Result>
{
    public Guid RequestId { get; set; }
    public Guid StaffId { get; set; } // Department head ID (from controller)
    public int FinalCapacity { get; set; }
}

