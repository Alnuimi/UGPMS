using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;
using UniversityStaffEntity = Sila.Domain.Academic.Entities.UniversityStaff;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.CreateUniversityStaff;

internal sealed class CreateUniversityStaffCommandHandler : IRequestHandler<CreateUniversityStaffCommand, Result<Guid>>
{
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateUniversityStaffCommandHandler(
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository,
        IUnitOfWork unitOfWork)
    {
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateUniversityStaffCommand request, CancellationToken cancellationToken)
    {
        // Check if staff number already exists (Business Logic validation)
        if (await _staffRepository.StaffNumberExistsAsync(request.StaffNumber, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "UniversityStaff.Number.Exists",
                $"Staff with number '{request.StaffNumber}' already exists.",
                $"A staff member with the number '{request.StaffNumber}' is already registered in the system."
            ));
        }

        // Verify department exists (Business Logic validation)
        if (!await _departmentRepository.ExistsAsync(request.DepartmentId, cancellationToken))
        {
            return Result.Failure<Guid>(Error.NotFound(
                "UniversityStaff.Department.NotFound",
                $"Department with ID {request.DepartmentId} not found.",
                $"The specified department does not exist in the system."
            ));
        }

        // Parse academic rank (Business Logic validation - already validated by FluentValidation, but double-check)
        var academicRank = AcademicRank.FromString(request.AcademicRank);
        if (academicRank == null)
        {
            return Result.Failure<Guid>(Error.Validation(
                "UniversityStaff.AcademicRank.Invalid",
                $"Invalid academic rank: {request.AcademicRank}",
                $"The academic rank '{request.AcademicRank}' is not a valid value."
            ));
        }

        
        // Use factory method instead of constructor
        var staff = UniversityStaffEntity.Create(
            request.StaffNumber,
            request.Name,
            request.Email,
            academicRank,
            request.DepartmentId,
            request.IsHead);
        if (request.IsHead)
        {
            var department = await _departmentRepository.GetByIdAsync(request.DepartmentId, cancellationToken);
            if (department?.HeadId != null && department?.HeadId != Guid.Empty)
            {
                return Result.Failure<Guid>(Error.NotFound(
                    "UniversityStaff.Department.HaveHead",
                    $"Department it's have head.",
                    $"The specified department it's have Head."
                ));
            }
            else
            {
                department?.AssignHead(staff.Id);
            }
        }

        await _staffRepository.AddAsync(staff, cancellationToken);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return Result.Success(staff.Id);
    }
}

