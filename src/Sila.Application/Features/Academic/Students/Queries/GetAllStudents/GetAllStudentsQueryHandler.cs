using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.Students.Queries.GetAllStudents;

internal sealed class GetAllStudentsQueryHandler : IRequestHandler<GetAllStudentsQuery, List<StudentDto>>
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

    public async Task<List<StudentDto>> Handle(GetAllStudentsQuery request, CancellationToken cancellationToken)
    {
        var students = await _studentRepository.GetAllAsync(cancellationToken);
        var departments = await _departmentRepository.GetAllAsync(cancellationToken);
        
        return students.Select(s => new StudentDto
        {
            Id = s.Id,
            StudentNumber = s.StudentNumber,
            Name = s.Name,
            Email = s.Email,
            DepartmentId = s.DepartmentId,
            DepartmentName = departments.FirstOrDefault(d => d.Id == s.DepartmentId)?.Name,
            EnrollmentDate = s.EnrollmentDate,
            CreatedAt = s.CreatedAt,
            UpdatedAt = s.UpdatedAt
        }).ToList();
    }
}

