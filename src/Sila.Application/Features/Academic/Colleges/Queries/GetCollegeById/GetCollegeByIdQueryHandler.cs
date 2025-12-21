using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetCollegeById;

internal sealed class GetCollegeByIdQueryHandler : IRequestHandler<GetCollegeByIdQuery, Result<CollegeDto>>
{
    private readonly ICollegeRepository _collegeRepository;

    public GetCollegeByIdQueryHandler(ICollegeRepository collegeRepository)
    {
        _collegeRepository = collegeRepository;
    }

    public async Task<Result<CollegeDto>> Handle(GetCollegeByIdQuery request, CancellationToken cancellationToken)
    {
        var college = await _collegeRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (college == null)
        {
            return Result.Failure<CollegeDto>(Error.NotFound(
                "College.NotFound",
                $"College with ID {request.Id} not found.",
                $"The specified college does not exist in the system."
            ));
        }

        var dto = new CollegeDto
        {
            Id = college.Id,
            Name = college.Name,
            Code = college.Code,
            CreatedAt = college.CreatedAt,
            UpdatedAt = college.UpdatedAt,
            DepartmentCount = college.Departments.Count
        };

        return Result.Success(dto);
    }
}

