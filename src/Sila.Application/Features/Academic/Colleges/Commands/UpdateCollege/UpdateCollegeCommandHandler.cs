using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.Colleges.Commands.UpdateCollege;

public class UpdateCollegeCommandHandler : IRequestHandler<UpdateCollegeCommand, Unit>
{
    private readonly ICollegeRepository _collegeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCollegeCommandHandler(
        ICollegeRepository collegeRepository,
        IUnitOfWork unitOfWork)
    {
        _collegeRepository = collegeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Unit> Handle(UpdateCollegeCommand request, CancellationToken cancellationToken)
    {
        var college = await _collegeRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (college == null)
        {
            throw new KeyNotFoundException($"College with ID {request.Id} not found.");
        }

        // Check if code already exists (excluding current college)
        if (request.Code != college.Code && 
            await _collegeRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            throw new InvalidOperationException($"College with code '{request.Code}' already exists.");
        }

        college.UpdateName(request.Name);
        college.UpdateCode(request.Code);
        _collegeRepository.Update(college);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}

