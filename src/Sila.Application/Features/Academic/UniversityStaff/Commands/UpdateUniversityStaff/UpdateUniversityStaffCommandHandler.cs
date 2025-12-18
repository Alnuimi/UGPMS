using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.UpdateUniversityStaff;

public class UpdateUniversityStaffCommandHandler : IRequestHandler<UpdateUniversityStaffCommand, Unit>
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

    public async Task<Unit> Handle(UpdateUniversityStaffCommand request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (staff == null)
        {
            throw new KeyNotFoundException($"University staff with ID {request.Id} not found.");
        }

        // Verify department exists
        if (!await _departmentRepository.ExistsAsync(request.DepartmentId, cancellationToken))
        {
            throw new KeyNotFoundException($"Department with ID {request.DepartmentId} not found.");
        }

        // Parse academic rank
        var academicRank = AcademicRank.FromString(request.AcademicRank);
        if (academicRank == null)
        {
            throw new ArgumentException($"Invalid academic rank: {request.AcademicRank}");
        }

        staff.UpdateName(request.Name);
        staff.UpdateEmail(request.Email);
        staff.UpdateAcademicRank(academicRank);
        staff.ChangeDepartment(request.DepartmentId);

        _staffRepository.Update(staff);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

