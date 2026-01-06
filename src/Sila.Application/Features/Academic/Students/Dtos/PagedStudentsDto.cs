using System;

namespace Sila.Application.Features.Academic.Students.Dtos;

public class PagedStudentsDto
{
     public List<StudentDto> Items {get; set;} = new ();
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
    public bool HasPreviousPage => PageNumber > 1;
    public bool HasNextPage => PageNumber < TotalPages;
}
