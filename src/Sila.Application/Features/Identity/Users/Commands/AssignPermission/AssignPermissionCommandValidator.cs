using FluentValidation;

namespace Sila.Application.Features.Identity.Users.Commands.AssignPermission;

public class AssignPermissionCommandValidator : AbstractValidator<AssignPermissionCommand>
{
    public AssignPermissionCommandValidator()
    {
        RuleFor(x => x.UserId)
            .NotEmpty().WithMessage("User ID is required");

        RuleFor(x => x.PermissionId)
            .NotEmpty().WithMessage("Permission ID is required");
    }
}

