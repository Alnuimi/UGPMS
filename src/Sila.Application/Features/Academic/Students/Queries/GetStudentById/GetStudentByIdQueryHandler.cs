using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.Academic.Repositories;

namespace Sila.Application.Features.Academic.Students.Queries.GetStudentById;

public class GetStudentByIdQueryHandler : IRequestHandler<GetStudentByIdQuery, StudentDto>
{
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public GetStudentByIdQueryHandler(
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository)
    {
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<StudentDto> Handle(GetStudentByIdQuery request, CancellationToken cancellationToken)
    {
        var student = await _studentRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (student == null)
        {
            throw new KeyNotFoundException($"Student with ID {request.Id} not found.");
        }

        var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);

        return new StudentDto
        {
            Id = student.Id,
            StudentNumber = student.StudentNumber,
            Name = student.Name,
            Email = student.Email,
            DepartmentId = student.DepartmentId,
            DepartmentName = department?.Name,
            EnrollmentDate = student.EnrollmentDate,
            CreatedAt = student.CreatedAt,
            UpdatedAt = student.UpdatedAt
        };
    }
}

