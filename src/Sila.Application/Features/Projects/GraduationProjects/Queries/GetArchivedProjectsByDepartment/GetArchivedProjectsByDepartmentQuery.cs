using MediatR;
using Sila.Application.Features.Projects.GraduationProjects.Dtos;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.GraduationProjects.Queries.GetArchivedProjectsByDepartment;

public class GetArchivedProjectsByDepartmentQuery : IRequest<Result<PagedGraduationProjectsDto>>
{
    public Guid DepartmentId { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
    public string? SearchTerm { get; set; }
}

