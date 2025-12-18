using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.DeleteUniversityStaff;

public class DeleteUniversityStaffCommandHandler : IRequestHandler<DeleteUniversityStaffCommand, Unit>
{
    private readonly IUniversityStaffRepository _staffRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteUniversityStaffCommandHandler(
        IUniversityStaffRepository staffRepository,
        IUnitOfWork unitOfWork)
    {
        _staffRepository = staffRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(DeleteUniversityStaffCommand request, CancellationToken cancellationToken)
    {
        var staff = await _staffRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (staff == null)
        {
            throw new KeyNotFoundException($"University staff with ID {request.Id} not found.");
        }

        // TODO: Check if staff is assigned as department head or has projects before deletion
        // For now, we allow deletion

        _staffRepository.Delete(staff);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

