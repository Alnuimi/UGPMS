using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Commands.CreateCollege;

internal sealed class CreateCollegeCommandHandler : IRequestHandler<CreateCollegeCommand, Result<Guid>>
{
    private readonly ICollegeRepository _collegeRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateCollegeCommandHandler(
        ICollegeRepository collegeRepository,
        IUnitOfWork unitOfWork)
    {
        _collegeRepository = collegeRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateCollegeCommand request, CancellationToken cancellationToken)
    {
        // Check if code already exists (Business Logic validation)
        if (await _collegeRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "College.Code.Exists",
                $"College with code '{request.Code}' already exists.",
                $"A college with the code '{request.Code}' is already registered in the system."
            ));
        }

        // Use factory method instead of constructor
        var college = College.Create(request.Name, request.Code);
        await _collegeRepository.AddAsync(college, cancellationToken);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return Result.Success(college.Id);
    }
}

