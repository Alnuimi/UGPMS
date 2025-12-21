using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Academic.Students.Commands.DeleteStudent;

internal sealed class DeleteStudentCommandHandler : IRequestHandler<DeleteStudentCommand, Result>
{
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteStudentCommandHandler(
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(DeleteStudentCommand request, CancellationToken cancellationToken)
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

        // TODO: Check if student has graduation projects before deletion - Business Logic validation
        // For now, we allow deletion

        _studentRepository.Delete(student);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

