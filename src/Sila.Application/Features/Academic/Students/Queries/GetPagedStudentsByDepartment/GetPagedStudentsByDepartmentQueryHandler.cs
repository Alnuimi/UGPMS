using System;
using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Queries.GetPagedStudentsByDepartment;

internal sealed class GetPagedStudentsByDepartmentQueryHandler : IRequestHandler<GetPagedStudentsByDepartmentQuery, Result<PagedStudentsDto>>
{
     private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetPagedStudentsByDepartmentQueryHandler(
        IStudentRepository studentRepository,
         IDepartmentRepository departmentRepository)
    {
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<Result<PagedStudentsDto>> Handle(GetPagedStudentsByDepartmentQuery request, CancellationToken cancellationToken)
    {
        var students = await _studentRepository.GetByDepartmentIdAsync(request.DepartmentId, cancellationToken);

         var totalCount = students.Count();

       var departmentIds = students
            .Select(s => s.DepartmentId)
            .Distinct()
            .ToList();

        // Get department names in a single query
       var departmentNames = departmentIds.Any()
            ? await _departmentRepository.GetDepartmentNamesByIdsAsync(departmentIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
       if (!string.IsNullOrWhiteSpace(request.SearchTerm))
        {
            var searchTerm = request.SearchTerm.Trim().ToLower();

            students = students.Where(s => 
                s.Name.ToLower().Contains(searchTerm)
                || s.Email.ToLower().Contains(searchTerm)
                || (departmentNames.TryGetValue(s.DepartmentId, out var departmentName) && departmentName.ToLower().Contains(searchTerm))
                || s.StudentNumber.ToLower().Contains(searchTerm)
            ).ToList();
        }

        var pagedStudents = students
            .OrderByDescending(s => s.CreatedAt)
            .Skip((request.PageNumber -1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();

        var items = pagedStudents.Select(s =>{
            return new StudentDto
            {
                Id = s.Id,
                StudentNumber = s.StudentNumber,
                Name = s.Name,
                Email = s.Email,
                DepartmentId = s.DepartmentId,
                DepartmentName = departmentNames.TryGetValue(s.DepartmentId, out var departmentName) ? departmentName : null,
                EnrollmentDate = s.EnrollmentDate,
                CreatedAt = s.CreatedAt,
                UpdatedAt = s.UpdatedAt 
            };
        }).ToList();

        var result = new PagedStudentsDto
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize  
        };

        return Result.Success(result);
    }
}
