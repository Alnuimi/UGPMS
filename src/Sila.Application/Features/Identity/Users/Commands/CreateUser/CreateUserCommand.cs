using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Users.Commands.CreateUser;

public class CreateUserCommand : IRequest<Result<Guid>>
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string Password { get; set; } = string.Empty;
    public string UserType { get; set; } = string.Empty;
    public string VerificationMethod { get; set; } = string.Empty;
    public Guid? StudentId { get; set; }
    public Guid? StaffId { get; set; }
    public List<Guid> RoleIds { get; set; } = new();
}

