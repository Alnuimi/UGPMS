using MediatR;
using Sila.Application.Features.Academic.Students.Dtos;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Queries.GetStudentById;

internal sealed class GetStudentByIdQueryHandler : IRequestHandler<GetStudentByIdQuery, Result<StudentDto>>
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

    public async Task<Result<StudentDto>> Handle(GetStudentByIdQuery request, CancellationToken cancellationToken)
    {
        var student = await _studentRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (student == null)
        {
            return Result.Failure<StudentDto>(Error.NotFound(
                "Student.NotFound",
                $"Student with ID {request.Id} not found.",
                $"The specified student does not exist in the system."
            ));
        }

        var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);

        var dto = new StudentDto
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

        return Result.Success(dto);
    }
}

