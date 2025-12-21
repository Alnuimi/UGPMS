using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Commands.UpdateStudent;

internal sealed class UpdateStudentCommandHandler : IRequestHandler<UpdateStudentCommand, Result>
{
    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateStudentCommandHandler(
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        IUnitOfWork unitOfWork)
    {
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(UpdateStudentCommand request, CancellationToken cancellationToken)
    {
        var student = await _studentRepository.GetByIdAsync(request.Id, cancellationToken);
        
        if (student == null)
        {
            return Result.Failure(Error.NotFound(
                "Student.NotFound",
                $"Student with ID {request.Id} not found.",
                $"The specified student does not exist in the system."
            ));
        }

        // Verify department exists - Business Logic validation
        if (!await _departmentRepository.ExistsAsync(request.DepartmentId, cancellationToken))
        {
            return Result.Failure(Error.NotFound(
                "Student.Department.NotFound",
                $"Department with ID {request.DepartmentId} not found.",
                $"The specified department does not exist in the system."
            ));
        }

        student.UpdateName(request.Name);
        student.UpdateEmail(request.Email);
        student.ChangeDepartment(request.DepartmentId);

        _studentRepository.Update(student);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

