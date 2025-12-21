using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.UpdateUniversityStaff;

internal sealed class UpdateUniversityStaffCommandHandler : IRequestHandler<UpdateUniversityStaffCommand, Result>
{
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateUniversityStaffCommandHandler(
        IUniversityStaffRepository staffRepository,
        IDepartmentRepository departmentRepository,
        IUnitOfWork unitOfWork)
    {
        _staffRepository = staffRepository;
        _departmentRepository = departmentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(UpdateUniversityStaffCommand request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (staff == null)
        {
            return Result.Failure(Error.NotFound(
                "UniversityStaff.NotFound",
                $"University staff with ID {request.Id} not found.",
                $"The specified staff member does not exist in the system."
            ));
        }

        // Verify department exists - Business Logic validation
        if (!await _departmentRepository.ExistsAsync(request.DepartmentId, cancellationToken))
        {
            return Result.Failure(Error.NotFound(
                "UniversityStaff.Department.NotFound",
                $"Department with ID {request.DepartmentId} not found.",
                $"The specified department does not exist in the system."
            ));
        }

        // Parse academic rank (Business Logic validation - already validated by FluentValidation, but double-check)
        var academicRank = AcademicRank.FromString(request.AcademicRank);
        if (academicRank == null)
        {
            return Result.Failure(Error.Validation(
                "UniversityStaff.AcademicRank.Invalid",
                $"Invalid academic rank: {request.AcademicRank}",
                $"The academic rank '{request.AcademicRank}' is not a valid value."
            ));
        }

        staff.UpdateName(request.Name);
        staff.UpdateEmail(request.Email);
        staff.UpdateAcademicRank(academicRank);
        staff.ChangeDepartment(request.DepartmentId);

        _staffRepository.Update(staff);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

