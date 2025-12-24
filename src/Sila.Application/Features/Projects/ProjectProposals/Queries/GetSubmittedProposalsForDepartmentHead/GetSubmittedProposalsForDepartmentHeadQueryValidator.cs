using FluentValidation;

namespace Sila.Application.Features.Projects.ProjectProposals.Queries.GetSubmittedProposalsForDepartmentHead;

public class GetSubmittedProposalsForDepartmentHeadQueryValidator : AbstractValidator<GetSubmittedProposalsForDepartmentHeadQuery>
{
    public GetSubmittedProposalsForDepartmentHeadQueryValidator()
    {
        RuleFor(x => x.DepartmentHeadStaffId)
            .NotEmpty()
            .WithMessage("Department Head Staff ID is required.");
    }
}

