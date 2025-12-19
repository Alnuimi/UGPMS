using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.Colleges.Commands.CreateCollege;

public class CreateCollegeCommandHandler : IRequestHandler<CreateCollegeCommand, Guid>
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

    public async Task<Guid> Handle(CreateCollegeCommand request, CancellationToken cancellationToken)
    {
        // Check if code already exists
        if (await _collegeRepository.CodeExistsAsync(request.Code, cancellationToken))
        {
            throw new InvalidOperationException($"College with code '{request.Code}' already exists.");
        }

        // Use factory method instead of constructor
        var college = College.Create(request.Name, request.Code);
        await _collegeRepository.AddAsync(college, cancellationToken);
        
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return college.Id;
    }
}

