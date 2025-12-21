using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Commands.UpdateCollege;

internal sealed class UpdateCollegeCommandHandler : IRequestHandler<UpdateCollegeCommand, Result>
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

    public async Task<Result> Handle(UpdateCollegeCommand request, CancellationToken cancellationToken)
    {
        var college = await _collegeRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (college == null)
        {
            return Result.Failure(Error.NotFound(
                "College.NotFound",
                $"College with ID {request.Id} not found.",
                $"The specified college does not exist in the system."
            ));
        }

        // Check if code already exists (excluding current college) - Business Logic validation
        if (request.Code != college.Code && 
            await _collegeRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            return Result.Failure(Error.Conflict(
                "College.Code.Exists",
                $"College with code '{request.Code}' already exists.",
                $"A college with the code '{request.Code}' is already registered in the system."
            ));
        }

        college.UpdateName(request.Name);
        college.UpdateCode(request.Code);
        _collegeRepository.Update(college);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

