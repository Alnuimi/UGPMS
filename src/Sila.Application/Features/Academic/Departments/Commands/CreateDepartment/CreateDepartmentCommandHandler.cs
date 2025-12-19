using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.Departments.Commands.CreateDepartment;

public class CreateDepartmentCommandHandler : IRequestHandler<CreateDepartmentCommand, Guid>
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

    public async Task<Guid> Handle(CreateDepartmentCommand request, CancellationToken cancellationToken)
    {
        // Verify college exists (without loading departments to avoid tracking issues)
        if (!await _collegeRepository.ExistsAsync(request.CollegeId, cancellationToken))
        {
            throw new KeyNotFoundException($"College with ID {request.CollegeId} not found.");
        }

        // Check if code already exists
        if (await _departmentRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            throw new InvalidOperationException($"Department with code '{request.Code}' already exists.");
        }

        // Use factory method - if headId is provided, use CreateWithHead, otherwise use Create
        var department = request.HeadId.HasValue
            ? Department.CreateWithHead(request.Name, request.Code, request.CollegeId, request.HeadId.Value)
            : Department.Create(request.Name, request.Code, request.CollegeId);

        await _departmentRepository.AddAsync(department, cancellationToken);
        
        // Note: We don't need to add department to college manually
        // EF Core will handle the relationship automatically through CollegeId foreign key
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return department.Id;
    }
}

