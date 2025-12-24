using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.AssignLeader;

public class AssignLeaderCommand : IRequest<Result<Unit>>
{
    public Guid TeamId { get; set; }
    public Guid StudentId { get; set; }
    public Guid? RequestedByStudentId { get; set; } // Student ID from JWT token
}

