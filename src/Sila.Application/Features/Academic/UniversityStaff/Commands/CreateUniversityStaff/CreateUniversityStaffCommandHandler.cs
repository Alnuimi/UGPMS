using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Academic.ValueObjects;
using Sila.Domain.Common;
using UniversityStaffEntity = Sila.Domain.Academic.Entities.UniversityStaff;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.CreateUniversityStaff;

public class CreateUniversityStaffCommandHandler : IRequestHandler<CreateUniversityStaffCommand, Guid>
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

    public async Task<Guid> Handle(CreateUniversityStaffCommand request, CancellationToken cancellationToken)
    {
        // Check if staff number already exists
        if (await _staffRepository.StaffNumberExistsAsync(request.StaffNumber, cancellationToken))
        {
            throw new InvalidOperationException($"Staff with number '{request.StaffNumber}' already exists.");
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

        // Use factory method instead of constructor
        var staff = UniversityStaffEntity.Create(
            request.StaffNumber,
            request.Name,
            request.Email,
            academicRank,
            request.DepartmentId);

        await _staffRepository.AddAsync(staff, cancellationToken);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return staff.Id;
    }
}

