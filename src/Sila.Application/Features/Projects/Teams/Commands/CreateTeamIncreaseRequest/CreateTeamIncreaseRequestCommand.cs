using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeamIncreaseRequest;

public class CreateTeamIncreaseRequestCommand : IRequest<Result<Guid>>
{
    public Guid TeamId { get; set; }
    public Guid StudentId { get; set; } // From controller
    public string Reason { get; set; } = string.Empty;
    public int RequestedCapacity { get; set; }
}

