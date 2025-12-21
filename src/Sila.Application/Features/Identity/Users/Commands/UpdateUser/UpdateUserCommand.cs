using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.UpdateUser;

public class UpdateUserCommand : IRequest<Result>
{
    public Guid Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
}

