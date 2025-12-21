using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Departments.Commands.CreateDepartment;

internal sealed class CreateDepartmentCommandHandler : IRequestHandler<CreateDepartmentCommand, Result<Guid>>
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly ICollegeRepository _collegeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateDepartmentCommandHandler(
        IDepartmentRepository departmentRepository,
        ICollegeRepository collegeRepository,
        IUnitOfWork unitOfWork)
    {
        _departmentRepository = departmentRepository;
        _collegeRepository = collegeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateDepartmentCommand request, CancellationToken cancellationToken)
    {
        // Verify college exists (Business Logic validation)
        if (!await _collegeRepository.ExistsAsync(request.CollegeId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Department.College.NotFound",
                $"College with ID {request.CollegeId} not found.",
                $"The specified college does not exist in the system."
            ));
        }

        // Check if code already exists (Business Logic validation)
        if (await _departmentRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "Department.Code.Exists",
                $"Department with code '{request.Code}' already exists.",
                $"A department with the code '{request.Code}' is already registered in the system."
            ));
        }

        // Use factory method - if headId is provided, use CreateWithHead, otherwise use Create
        var department = request.HeadId.HasValue
            ? Department.CreateWithHead(request.Name, request.Code, request.CollegeId, request.HeadId.Value)
            : Department.Create(request.Name, request.Code, request.CollegeId);

        await _departmentRepository.AddAsync(department, cancellationToken);
        
        // Note: We don't need to add department to college manually
        // EF Core will handle the relationship automatically through CollegeId foreign key
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return Result.Success(department.Id);
    }
}

