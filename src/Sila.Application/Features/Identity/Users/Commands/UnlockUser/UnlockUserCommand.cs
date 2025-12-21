using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.UnlockUser;

public class UnlockUserCommand : IRequest<Result>
{
    public Guid UserId { get; set; }
}

