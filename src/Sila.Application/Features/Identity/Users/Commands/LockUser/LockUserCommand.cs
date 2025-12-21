using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.LockUser;

public class LockUserCommand : IRequest<Result>
{
    public Guid UserId { get; set; }
}

