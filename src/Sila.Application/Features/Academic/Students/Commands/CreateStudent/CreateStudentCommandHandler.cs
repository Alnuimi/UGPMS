using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Commands.CreateStudent;

internal sealed class CreateStudentCommandHandler : IRequestHandler<CreateStudentCommand, Result<Guid>>
{
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateStudentCommandHandler(
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        IUnitOfWork unitOfWork)
    {
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<Guid>> Handle(CreateStudentCommand request, CancellationToken cancellationToken)
    {
        // Check if student number already exists (Business Logic validation)
        if (await _studentRepository.StudentNumberExistsAsync(request.StudentNumber, cancellationToken))
        {
            return Result.Failure<Guid>(Error.Conflict(
                "Student.Number.Exists",
                $"Student with number '{request.StudentNumber}' already exists.",
                $"A student with the number '{request.StudentNumber}' is already registered in the system."
            ));
        }

        // Verify department exists (Business Logic validation)
        var department = await _departmentRepository.GetByIdAsync(request.DepartmentId, cancellationToken);
        if (department == null)
        {
            return Result.Failure<Guid>(Error.NotFound(
                "Student.Department.NotFound",
                $"Department with ID {request.DepartmentId} not found.",
                $"The specified department does not exist in the system."
            ));
        }

        // Use factory method instead of constructor
        var student = Student.Create(request.StudentNumber, request.Name, request.Email, request.DepartmentId);

        await _studentRepository.AddAsync(student, cancellationToken);
        
        // Note: We don't need to add student to department manually
        // EF Core will handle the relationship automatically through DepartmentId foreign key

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return Result.Success(student.Id);
    }
}

