using MediatR;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Identity.Auth.Commands.ChangePassword;

public class ChangePasswordCommand : IRequest<Result>
{
    public Guid UserId { get; set; }
    public string CurrentPassword { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;
    public string ConfirmPassword { get; set; } = string.Empty;
}

