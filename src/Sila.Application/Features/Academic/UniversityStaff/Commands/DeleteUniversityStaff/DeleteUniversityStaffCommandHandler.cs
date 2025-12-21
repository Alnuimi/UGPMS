using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.UniversityStaff.Commands.DeleteUniversityStaff;

internal sealed class DeleteUniversityStaffCommandHandler : IRequestHandler<DeleteUniversityStaffCommand, Result>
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

    public async Task<Result> Handle(DeleteUniversityStaffCommand request, CancellationToken cancellationToken)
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

        // TODO: Check if staff is assigned as department head or has projects before deletion - Business Logic validation
        // For now, we allow deletion

        _staffRepository.Delete(staff);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

