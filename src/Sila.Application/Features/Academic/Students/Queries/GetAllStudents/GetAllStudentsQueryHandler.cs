using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Queries.GetAllStudents;

internal sealed class GetAllStudentsQueryHandler : IRequestHandler<GetAllStudentsQuery, Result<List<StudentDto>>>
{
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetAllStudentsQueryHandler(
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository)
    {
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<Result<List<StudentDto>>> Handle(GetAllStudentsQuery request, CancellationToken cancellationToken)
    {
        var students = await _studentRepository.GetAllAsync(cancellationToken);
        
        // Get all unique department IDs from students
        var departmentIds = students
            .Select(s => s.DepartmentId)
            .Distinct()
            .ToList();

        // Get department names in a single query
        var departmentNames = departmentIds.Any()
            ? await _departmentRepository.GetDepartmentNamesByIdsAsync(departmentIds, cancellationToken)
            : new Dictionary<Guid, string>();
        
        var result = students.Select(s => new StudentDto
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
        }).ToList();

        return Result.Success(result);
    }
}

