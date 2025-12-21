using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Commands.DeleteCollege;

internal sealed class DeleteCollegeCommandHandler : IRequestHandler<DeleteCollegeCommand, Result>
{
    private readonly ICollegeRepository _collegeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCollegeCommandHandler(
        ICollegeRepository collegeRepository,
        IUnitOfWork unitOfWork)
    {
        _collegeRepository = collegeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(DeleteCollegeCommand request, CancellationToken cancellationToken)
    {
        var college = await _collegeRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (college == null)
        {
            return Result.Failure(Error.NotFound(
                "College.NotFound",
                $"College with ID {request.Id} not found.",
                $"The specified college does not exist in the system."
            ));
        }

        // Check if college has departments - Business Logic validation
        if (college.Departments.Any())
        {
            return Result.Failure(Error.BusinessRule(
                "College.HasDepartments",
                "Cannot delete college that has departments.",
                "Please remove all departments first before deleting the college."
            ));
        }

        _collegeRepository.Delete(college);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}


