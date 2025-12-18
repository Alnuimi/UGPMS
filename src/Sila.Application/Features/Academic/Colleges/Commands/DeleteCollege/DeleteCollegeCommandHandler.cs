using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.Colleges.Commands.DeleteCollege;

public class DeleteCollegeCommandHandler : IRequestHandler<DeleteCollegeCommand, Unit>
{
    private readonly ICollegeRepository _collegeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCollegeCommandHandler(
        ICollegeRepository collegeRepository,
        IUnitOfWork unitOfWork)
    {
        _collegeRepository = collegeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(DeleteCollegeCommand request, CancellationToken cancellationToken)
    {
        var college = await _collegeRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (college == null)
        {
            throw new KeyNotFoundException($"College with ID {request.Id} not found.");
        }

        // Check if college has departments
        if (college.Departments.Any())
        {
            throw new InvalidOperationException("Cannot delete college that has departments. Please remove all departments first.");
        }

        _collegeRepository.Delete(college);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}


