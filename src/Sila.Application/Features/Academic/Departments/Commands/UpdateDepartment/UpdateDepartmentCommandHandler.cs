using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Commands.UpdateDepartment;

internal sealed class UpdateDepartmentCommandHandler : IRequestHandler<UpdateDepartmentCommand, Result>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateDepartmentCommandHandler(
        IDepartmentRepository departmentRepository,
        IUnitOfWork unitOfWork)
    {
        _departmentRepository = departmentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(UpdateDepartmentCommand request, CancellationToken cancellationToken)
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

        // Check if code already exists (excluding current department) - Business Logic validation
        if (request.Code != department.Code && 
            await _departmentRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            return Result.Failure(Error.Conflict(
                "Department.Code.Exists",
                $"Department with code '{request.Code}' already exists.",
                $"A department with the code '{request.Code}' is already registered in the system."
            ));
        }

        department.UpdateName(request.Name);
        department.UpdateCode(request.Code);

        if (request.HeadId.HasValue)
        {
            department.AssignHead(request.HeadId.Value);
        }
        else
        {
            department.RemoveHead();
        }

        _departmentRepository.Update(department);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

