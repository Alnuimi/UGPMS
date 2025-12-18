using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetCollegeById;

public class GetCollegeByIdQueryHandler : IRequestHandler<GetCollegeByIdQuery, CollegeDto>
{
    private readonly ICollegeRepository _collegeRepository;

    public GetCollegeByIdQueryHandler(ICollegeRepository collegeRepository)
    {
        _collegeRepository = collegeRepository;
    }

    public async Task<CollegeDto> Handle(GetCollegeByIdQuery request, CancellationToken cancellationToken)
    {
        var college = await _collegeRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (college == null)
        {
            throw new KeyNotFoundException($"College with ID {request.Id} not found.");
        }

        return new CollegeDto
        {
            Id = college.Id,
            Name = college.Name,
            Code = college.Code,
            CreatedAt = college.CreatedAt,
            UpdatedAt = college.UpdatedAt,
            DepartmentCount = college.Departments.Count
        };
    }
}

