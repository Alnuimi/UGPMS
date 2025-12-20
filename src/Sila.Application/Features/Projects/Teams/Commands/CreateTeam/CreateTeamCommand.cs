using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateTeam;

public class CreateTeamCommand : IRequest<Result<Guid>>
{
    public Guid LeaderId { get; set; }
}

