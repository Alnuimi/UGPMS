using MediatR;
using Sila.Application.Features.Projects.Teams.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Queries.GetMyInvitations;

public class GetMyInvitationsQuery : IRequest<Result<List<TeamInvitationDto>>>
{
    public Guid StudentId { get; set; }
}

