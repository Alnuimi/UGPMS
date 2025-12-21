using MediatR;
using Sila.Application.Features.Academic.Colleges.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.Colleges.Queries.GetAllColleges;

internal sealed class GetAllCollegesQueryHandler : IRequestHandler<GetAllCollegesQuery, List<CollegeDto>>
{
    private readonly ICollegeRepository _collegeRepository;

    public GetAllCollegesQueryHandler(ICollegeRepository collegeRepository)
    {
        _collegeRepository = collegeRepository;
    }

    public async Task<List<CollegeDto>> Handle(GetAllCollegesQuery request, CancellationToken cancellationToken)
    {
        var colleges = await _collegeRepository.GetAllAsync(cancellationToken);
        
        return colleges.Select(c => new CollegeDto
        {
            Id = c.Id,
            Name = c.Name,
            Code = c.Code,
            CreatedAt = c.CreatedAt,
            UpdatedAt = c.UpdatedAt,
            DepartmentCount = c.Departments?.Count ?? 0
        }).ToList();
    }
}

