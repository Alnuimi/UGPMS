using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.RejectTeamIncreaseRequest;

internal sealed class RejectTeamIncreaseRequestCommandHandler : IRequestHandler<RejectTeamIncreaseRequestCommand, Result>
{
    private readonly ITeamIncreaseRequestRepository _requestRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RejectTeamIncreaseRequestCommandHandler(
        ITeamIncreaseRequestRepository requestRepository,
        ITeamRepository teamRepository,
        IDepartmentRepository departmentRepository,
        IStudentRepository studentRepository,
        IUnitOfWork unitOfWork)
    {
        _requestRepository = requestRepository;
        _teamRepository = teamRepository;
        _departmentRepository = departmentRepository;
        _studentRepository = studentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result> Handle(RejectTeamIncreaseRequestCommand request, CancellationToken cancellationToken)
    {
        // Get request
        var increaseRequest = await _requestRepository.GetByIdAsync(request.RequestId, cancellationToken);
        if (increaseRequest == null)
        {
            return Result.Failure(Error.NotFound(
                "TeamIncreaseRequest.NotFound",
                $"Team increase request with ID {request.RequestId} not found.",
                "The specified request does not exist in the system."
            ));
        }

        // Validate request is Pending
        if (increaseRequest.Status != RequestStatus.Pending)
        {
            return Result.Failure(Error.BusinessRule(
                "TeamIncreaseRequest.NotPending",
                $"Request is not pending. Current status: {increaseRequest.Status.Value}",
                "Only pending requests can be rejected."
            ));
        }

        // Get team
        var team = await _teamRepository.GetByIdWithDetailsAsync(increaseRequest.TeamId, cancellationToken);
        if (team == null)
        {
            return Result.Failure(Error.NotFound(
                "Team.NotFound",
                $"Team with ID {increaseRequest.TeamId} not found.",
                "The team associated with this request does not exist."
            ));
        }

        // Get team's department (via first member)
        var firstMember = team.Members.FirstOrDefault();
        if (firstMember == null)
        {
            return Result.Failure(Error.BusinessRule(
                "TeamIncreaseRequest.TeamHasNoMembers",
                "Team has no members.",
                "Cannot reject request for a team with no members."
            ));
        }

        var student = await _studentRepository.GetByIdAsync(firstMember.StudentId, cancellationToken);
        if (student == null)
        {
            return Result.Failure(Error.NotFound(
                "Student.NotFound",
                $"Student with ID {firstMember.StudentId} not found.",
                "The student associated with this team does not exist."
            ));
        }

        var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);
        if (department == null)
        {
            return Result.Failure(Error.NotFound(
                "Department.NotFound",
                $"Department with ID {student.DepartmentId} not found.",
                "The department associated with this team does not exist."
            ));
        }

        // Validate user is department head
        if (!department.HeadId.HasValue || department.HeadId.Value != request.StaffId)
        {
            return Result.Failure(Error.Forbidden(
                "TeamIncreaseRequest.Reject.NotAuthorized",
                "Only the department head can reject increase requests.",
                "You must be the department head to reject this request."
            ));
        }

        // Reject request (raises domain event)
        increaseRequest.Reject(request.StaffId, request.RejectionReason);

        _requestRepository.Update(increaseRequest);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

