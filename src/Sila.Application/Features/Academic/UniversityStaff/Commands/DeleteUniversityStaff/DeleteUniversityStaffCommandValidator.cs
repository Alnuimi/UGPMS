using FluentValidation;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.DeleteUniversityStaff;

public class DeleteUniversityStaffCommandValidator : AbstractValidator<DeleteUniversityStaffCommand>
{
    public DeleteUniversityStaffCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("Staff ID is required");
    }
}

