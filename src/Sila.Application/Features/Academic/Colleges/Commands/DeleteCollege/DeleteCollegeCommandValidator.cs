using FluentValidation;

namespace Sila.Application.Features.Academic.Colleges.Commands.DeleteCollege;

public class DeleteCollegeCommandValidator : AbstractValidator<DeleteCollegeCommand>
{
    public DeleteCollegeCommandValidator()
    {
        RuleFor(x => x.Id)
            .NotEmpty().WithMessage("College ID is required");
    }
}

