using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Commands.DeleteDepartment;

internal sealed class DeleteDepartmentCommandHandler : IRequestHandler<DeleteDepartmentCommand, Result>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteDepartmentCommandHandler(
        IDepartmentRepository departmentRepository,
        IUnitOfWork unitOfWork)
    {
        _departmentRepository = departmentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(DeleteDepartmentCommand request, CancellationToken cancellationToken)
    {
        var department = await _departmentRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (department == null)
        {
            return Result.Failure(Error.NotFound(
                "Department.NotFound",
                $"Department with ID {request.Id} not found.",
                $"The specified department does not exist in the system."
            ));
        }

        // Check if department has students - Business Logic validation
        if (department.Students.Any())
        {
            return Result.Failure(Error.BusinessRule(
                "Department.HasStudents",
                "Cannot delete department that has students.",
                "Please remove all students first before deleting the department."
            ));
        }

        _departmentRepository.Delete(department);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

