using Sila.Application.Features.Projects.GraduationProjects.Dtos;

namespace Sila.Application.Features.Projects.GraduationProjects.Dtos;

public class PagedGraduationProjectsDto
{
    public List<GraduationProjectDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
    public bool HasPreviousPage => PageNumber > 1;
    public bool HasNextPage => PageNumber < TotalPages;
}
