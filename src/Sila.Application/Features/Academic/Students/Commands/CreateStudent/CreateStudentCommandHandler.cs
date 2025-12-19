using MediatR;
using Sila.Domain.Academic.Entities;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;

namespace Sila.Application.Features.Academic.Students.Commands.CreateStudent;

public class CreateStudentCommandHandler : IRequestHandler<CreateStudentCommand, Guid>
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

    public async Task<Guid> Handle(CreateStudentCommand request, CancellationToken cancellationToken)
    {
        // Check if student number already exists
        if (await _studentRepository.StudentNumberExistsAsync(request.StudentNumber, cancellationToken))
        {
            throw new InvalidOperationException($"Student with number '{request.StudentNumber}' already exists.");
        }

        // Verify department exists
        var department = await _departmentRepository.GetByIdAsync(request.DepartmentId, cancellationToken);
        if (department == null)
        {
            throw new KeyNotFoundException($"Department with ID {request.DepartmentId} not found.");
        }

        // Use factory method instead of constructor
        var student = Student.Create(request.StudentNumber, request.Name, request.Email, request.DepartmentId);

        await _studentRepository.AddAsync(student, cancellationToken);
        
        // Note: We don't need to add student to department manually
        // EF Core will handle the relationship automatically through DepartmentId foreign key

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        
        return student.Id;
    }
}

