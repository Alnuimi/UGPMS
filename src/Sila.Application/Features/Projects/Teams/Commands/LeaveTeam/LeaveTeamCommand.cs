using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.LeaveTeam;

public class LeaveTeamCommand : IRequest<Result<Unit>>
{
    public Guid TeamId { get; set; }
    public Guid MemberId { get; set; }
    public Guid? RequestedByStudentId { get; set; } // Student ID from JWT token
}

