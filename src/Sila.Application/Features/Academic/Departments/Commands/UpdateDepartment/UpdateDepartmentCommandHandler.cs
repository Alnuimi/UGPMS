using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.Departments.Commands.UpdateDepartment;

public class UpdateDepartmentCommandHandler : IRequestHandler<UpdateDepartmentCommand, Unit>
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

    public async Task<Unit> Handle(UpdateDepartmentCommand request, CancellationToken cancellationToken)
    {
        var department = await _departmentRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (department == null)
        {
            throw new KeyNotFoundException($"Department with ID {request.Id} not found.");
        }

        // Check if code already exists (excluding current department)
        if (request.Code != department.Code && 
            await _departmentRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            throw new InvalidOperationException($"Department with code '{request.Code}' already exists.");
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

        return Unit.Value;
    }
}

