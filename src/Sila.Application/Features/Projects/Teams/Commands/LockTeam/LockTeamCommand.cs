using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.LockTeam;

public class LockTeamCommand : IRequest<Result<Unit>>
{
    public Guid TeamId { get; set; }
    public Guid? RequestedByStudentId { get; set; }
    public int MaxMember { get; set; }
}