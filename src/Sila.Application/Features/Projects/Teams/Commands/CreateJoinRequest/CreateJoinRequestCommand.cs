using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.CreateJoinRequest;

public class CreateJoinRequestCommand : IRequest<Result<Guid>>
{
    public Guid TeamId { get; set; }
    public Guid StudentId { get; set; } // سيتم تعيينه من JWT token في Controller
    public string JoinLink { get; set; } = string.Empty;
}

