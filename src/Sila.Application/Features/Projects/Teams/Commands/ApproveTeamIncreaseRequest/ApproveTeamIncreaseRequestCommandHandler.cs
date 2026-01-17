using MediatR;
using Sila.Domain.Academic.Repositories;
using Sila.Domain.Common;
using Sila.Domain.Projects.Entities;
using Sila.Domain.Projects.Repositories;
using Sila.Domain.Projects.ValueObjects;
using Sila.Domain.SharedKernel;

namespace Sila.Application.Features.Projects.Teams.Commands.ApproveTeamIncreaseRequest;

internal sealed class ApproveTeamIncreaseRequestCommandHandler : IRequestHandler<ApproveTeamIncreaseRequestCommand, Result>
{
    private readonly ITeamIncreaseRequestRepository _requestRepository;
    private readonly ITeamRepository _teamRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ApproveTeamIncreaseRequestCommandHandler(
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

    public async Task<Result> Handle(ApproveTeamIncreaseRequestCommand request, CancellationToken cancellationToken)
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
                "Only pending requests can be approved."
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
                "Cannot approve request for a team with no members."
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
                "TeamIncreaseRequest.Approve.NotAuthorized",
                "Only the department head can approve increase requests.",
                "You must be the department head to approve this request."
            ));
        }

        // Validate finalCapacity >= current member count and >= requestedCapacity
        if (request.FinalCapacity < team.Members.Count)
        {
            return Result.Failure(Error.Validation(
                "TeamIncreaseRequest.FinalCapacity.Invalid",
                $"Final capacity ({request.FinalCapacity}) cannot be less than current member count ({team.Members.Count}).",
                "The final capacity must be at least equal to the current number of team members."
            ));
        }

        if (request.FinalCapacity < increaseRequest.RequestedCapacity)
        {
            return Result.Failure(Error.Validation(
                "TeamIncreaseRequest.FinalCapacity.Invalid2",
                $"Final capacity ({request.FinalCapacity}) cannot be less than requested capacity ({increaseRequest.RequestedCapacity}).",
                "The final capacity must be at least equal to the requested capacity."
            ));
        }

        // Approve request (sets finalCapacity and raises domain event)
        increaseRequest.Approve(request.StaffId, request.FinalCapacity);

        // Update team capacity (raises TeamCapacityChangedEvent)
        team.SetMaxMembers(request.FinalCapacity);

        _requestRepository.Update(increaseRequest);
        _teamRepository.Update(team);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

